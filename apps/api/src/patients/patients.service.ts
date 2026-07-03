import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import type {
  Patient,
  PatientAllergy,
  PatientCondition,
  PrescriptionItem,
} from "@medscript/db";
import type {
  AllergyResponse,
  ConditionResponse,
  CreateAllergyInput,
  CreateConditionInput,
  CreatePatientInput,
  ListPatientsQuery,
  ListPatientsResponse,
  PatientDetailResponse,
  PatientHistoryQuery,
  PatientHistoryResponse,
  PatientResponse,
  UpdateConditionInput,
  UpdatePatientInput,
} from "@medscript/contracts";
import { PatientRepository } from "./patient.repository";
import { AuditService } from "../audit/audit.service";

/**
 * Patient business rules (ADR-3). The repository scopes every query to the
 * acting doctor (ADR-8), so a missing row means "not yours or not found" — both
 * answered with 404. Mutations and profile reads are audited (ADR-10).
 */
@Injectable()
export class PatientsService {
  constructor(
    private readonly patients: PatientRepository,
    private readonly audit: AuditService,
  ) {}

  async create(doctorId: number, input: CreatePatientInput): Promise<PatientResponse> {
    let row: Patient;
    try {
      row = await this.patients.create(doctorId, {
        name: input.name,
        phone: input.phone ?? null,
        dob: input.dob ?? null,
        sex: input.sex ?? null,
        notes: input.notes ?? null,
        noKnownAllergies: input.noKnownAllergies ?? false,
      });
    } catch (err) {
      throw this.mapDuplicatePhone(err);
    }
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.create",
      entity: "patient",
      entityId: row.patientId,
      after: this.toResponse(row),
    });
    return this.toResponse(row);
  }

  async list(doctorId: number, query: ListPatientsQuery): Promise<ListPatientsResponse> {
    const rows = await this.patients.list(doctorId, {
      search: query.search,
      cursor: query.cursor,
      limit: query.limit,
    });
    const hasMore = rows.length > query.limit;
    const items = hasMore ? rows.slice(0, query.limit) : rows;
    const last = items.at(-1);
    return {
      items: items.map((r) => this.toResponse(r)),
      nextCursor: hasMore && last ? last.patientId : null,
    };
  }

  /** Profile + current allergies/conditions (§6.2). */
  async getDetail(doctorId: number, patientId: number): Promise<PatientDetailResponse> {
    const row = await this.requirePatient(doctorId, patientId);
    const [allergies, conditions] = await Promise.all([
      this.patients.listAllergies(patientId),
      this.patients.listConditions(patientId),
    ]);
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.read",
      entity: "patient",
      entityId: patientId,
    });
    return {
      ...this.toResponse(row),
      allergies: allergies.map((a) => this.toAllergy(a)),
      conditions: conditions.map((c) => this.toCondition(c)),
    };
  }

  /**
   * The patient's prescription timeline, newest-first (§6.2). Items for the whole
   * page are fetched in one query and grouped in memory (no N+1). Every read is
   * audited — health-record access must be traceable (ADR-10).
   */
  async getHistory(
    doctorId: number,
    patientId: number,
    query: PatientHistoryQuery,
  ): Promise<PatientHistoryResponse> {
    await this.requirePatient(doctorId, patientId);

    const rows = await this.patients.listHistory(doctorId, patientId, {
      cursor: query.cursor,
      limit: query.limit,
    });
    const hasMore = rows.length > query.limit;
    const page = hasMore ? rows.slice(0, query.limit) : rows;

    const items = await this.patients.itemsForPrescriptions(
      page.map((p) => p.prescriptionId),
    );
    const byPrescription = new Map<number, PrescriptionItem[]>();
    for (const item of items) {
      const list = byPrescription.get(item.prescriptionId) ?? [];
      list.push(item);
      byPrescription.set(item.prescriptionId, list);
    }

    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.history.read",
      entity: "patient",
      entityId: patientId,
    });

    const last = page.at(-1);
    return {
      items: page.map((p) => ({
        type: "prescription" as const,
        prescriptionId: p.prescriptionId,
        status: p.status,
        issuedAt: p.issuedAt ? p.issuedAt.toISOString() : null,
        diagnosis: p.diagnosis,
        medicines: (byPrescription.get(p.prescriptionId) ?? []).map((i) => ({
          name: i.freeTextDrug ?? "",
          dose: i.dose,
          doseUnit: i.doseUnit,
          frequency: i.frequency,
          route: i.route,
          duration: i.duration,
          instructions: i.instructions,
        })),
      })),
      nextCursor: hasMore && last ? last.prescriptionId : null,
    };
  }

  async update(
    doctorId: number,
    patientId: number,
    input: UpdatePatientInput,
  ): Promise<PatientResponse> {
    const before = await this.requirePatient(doctorId, patientId);
    let row: Patient | null;
    try {
      row = await this.patients.update(doctorId, patientId, {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.phone !== undefined && { phone: input.phone ?? null }),
        ...(input.dob !== undefined && { dob: input.dob ?? null }),
        ...(input.sex !== undefined && { sex: input.sex ?? null }),
        ...(input.notes !== undefined && { notes: input.notes ?? null }),
        ...(input.noKnownAllergies !== undefined && {
          noKnownAllergies: input.noKnownAllergies,
        }),
      });
    } catch (err) {
      throw this.mapDuplicatePhone(err);
    }
    if (!row) throw new NotFoundException("Patient not found");
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.update",
      entity: "patient",
      entityId: patientId,
      before: this.toResponse(before),
      after: this.toResponse(row),
    });
    return this.toResponse(row);
  }

  async remove(doctorId: number, patientId: number): Promise<void> {
    const deleted = await this.patients.softDelete(doctorId, patientId);
    if (!deleted) throw new NotFoundException("Patient not found");
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.delete",
      entity: "patient",
      entityId: patientId,
    });
  }

  async addAllergy(
    doctorId: number,
    patientId: number,
    input: CreateAllergyInput,
  ): Promise<AllergyResponse> {
    await this.requirePatient(doctorId, patientId);
    const row = await this.patients.addAllergy(patientId, {
      substance: input.substance,
      reaction: input.reaction ?? null,
      severity: input.severity ?? null,
    });
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.allergy.add",
      entity: "patient",
      entityId: patientId,
      after: this.toAllergy(row),
    });
    return this.toAllergy(row);
  }

  async removeAllergy(doctorId: number, patientId: number, allergyId: string): Promise<void> {
    await this.requirePatient(doctorId, patientId);
    const deleted = await this.patients.softDeleteAllergy(patientId, allergyId);
    if (!deleted) throw new NotFoundException("Allergy not found");
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.allergy.remove",
      entity: "patient",
      entityId: patientId,
      before: { allergyId },
    });
  }

  async addCondition(
    doctorId: number,
    patientId: number,
    input: CreateConditionInput,
  ): Promise<ConditionResponse> {
    await this.requirePatient(doctorId, patientId);
    const row = await this.patients.addCondition(patientId, {
      condition: input.condition,
      status: input.status,
    });
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.condition.add",
      entity: "patient",
      entityId: patientId,
      after: this.toCondition(row),
    });
    return this.toCondition(row);
  }

  async updateCondition(
    doctorId: number,
    patientId: number,
    conditionId: string,
    input: UpdateConditionInput,
  ): Promise<ConditionResponse> {
    await this.requirePatient(doctorId, patientId);
    const row = await this.patients.updateCondition(patientId, conditionId, input.status);
    if (!row) throw new NotFoundException("Condition not found");
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "patient.condition.update",
      entity: "patient",
      entityId: patientId,
      after: this.toCondition(row),
    });
    return this.toCondition(row);
  }

  private async requirePatient(doctorId: number, patientId: number): Promise<Patient> {
    const row = await this.patients.findById(doctorId, patientId);
    if (!row) throw new NotFoundException("Patient not found");
    return row;
  }

  private toResponse(p: Patient): PatientResponse {
    return {
      patientId: p.patientId,
      name: p.name,
      phone: p.phone,
      dob: p.dob,
      sex: p.sex,
      notes: p.notes,
      noKnownAllergies: p.noKnownAllergies,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

  private toAllergy(a: PatientAllergy): AllergyResponse {
    return {
      id: a.id,
      substance: a.substance,
      reaction: a.reaction,
      severity: a.severity,
      notedAt: a.notedAt.toISOString(),
    };
  }

  private toCondition(c: PatientCondition): ConditionResponse {
    return {
      id: c.id,
      condition: c.condition,
      status: c.status,
      notedAt: c.notedAt.toISOString(),
    };
  }

  private mapDuplicatePhone(err: unknown): Error {
    const e = err as { code?: string; constraint_name?: string };
    if (e?.code === "23505") {
      return new ConflictException("A patient with this phone number already exists");
    }
    return err as Error;
  }
}
