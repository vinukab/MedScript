import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import type { Prescription, PrescriptionItem } from "@medscript/db";
import type {
  CreatePrescriptionInput,
  ListPrescriptionsQuery,
  ListPrescriptionsResponse,
  PrescriptionItemInput,
  PrescriptionItemResponse,
  PrescriptionResponse,
  UpdatePrescriptionInput,
} from "@medscript/contracts";
import { PrescriptionRepository } from "./prescription.repository";
import { PatientRepository } from "../patients/patient.repository";
import { AuditService } from "../audit/audit.service";

/**
 * Prescription rules (ADR-3/9). Central invariant: a prescription is editable
 * only while it is a draft. Once issued it is a legal document — every edit path
 * asserts draft first and rejects with 409 otherwise. Ownership is enforced by
 * the repository's doctor-scoping; mutations and reads are audited (ADR-10).
 */
@Injectable()
export class PrescriptionsService {
  constructor(
    private readonly prescriptions: PrescriptionRepository,
    private readonly patients: PatientRepository,
    private readonly audit: AuditService,
  ) {}

  async create(
    doctorId: number,
    input: CreatePrescriptionInput,
  ): Promise<PrescriptionResponse> {
    // The patient must belong to this doctor (ADR-8) before we prescribe for them.
    const patient = await this.patients.findById(doctorId, input.patientId);
    if (!patient) throw new NotFoundException("Patient not found");

    const row = await this.prescriptions.create(
      doctorId,
      input.patientId,
      input.diagnosis ?? null,
      (input.items ?? []).map((i) => this.toItemValues(i)),
    );
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.create",
      entity: "prescription",
      entityId: row.prescriptionId,
    });
    return this.getDetail(doctorId, row.prescriptionId, { audit: false });
  }

  async getDetail(
    doctorId: number,
    prescriptionId: number,
    opts: { audit: boolean } = { audit: true },
  ): Promise<PrescriptionResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    const items = await this.prescriptions.listItems(prescriptionId);
    if (opts.audit) {
      await this.audit.record({
        actorDoctorId: doctorId,
        action: "prescription.read",
        entity: "prescription",
        entityId: prescriptionId,
      });
    }
    return this.toResponse(row, items);
  }

  async list(
    doctorId: number,
    query: ListPrescriptionsQuery,
  ): Promise<ListPrescriptionsResponse> {
    const rows = await this.prescriptions.list(doctorId, {
      patientId: query.patientId,
      status: query.status,
      cursor: query.cursor,
      limit: query.limit,
    });
    const hasMore = rows.length > query.limit;
    const page = hasMore ? rows.slice(0, query.limit) : rows;
    const last = page.at(-1);
    return {
      items: page.map((r) => ({
        prescriptionId: r.prescriptionId,
        patientId: r.patientId,
        diagnosis: r.diagnosis,
        status: r.status,
        issuedAt: r.issuedAt ? r.issuedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
        itemCount: r.itemCount,
      })),
      nextCursor: hasMore && last ? last.prescriptionId : null,
    };
  }

  async updateHeader(
    doctorId: number,
    prescriptionId: number,
    input: UpdatePrescriptionInput,
  ): Promise<PrescriptionResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    this.assertDraft(row);
    await this.prescriptions.updateHeader(doctorId, prescriptionId, {
      diagnosis: input.diagnosis,
    });
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.update",
      entity: "prescription",
      entityId: prescriptionId,
    });
    return this.getDetail(doctorId, prescriptionId, { audit: false });
  }

  async addItem(
    doctorId: number,
    prescriptionId: number,
    input: PrescriptionItemInput,
  ): Promise<PrescriptionItemResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    this.assertDraft(row);
    const item = await this.prescriptions.addItem(prescriptionId, this.toItemValues(input));
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.item.add",
      entity: "prescription",
      entityId: prescriptionId,
    });
    return this.toItem(item);
  }

  async removeItem(
    doctorId: number,
    prescriptionId: number,
    itemId: string,
  ): Promise<void> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    this.assertDraft(row);
    const removed = await this.prescriptions.removeItem(prescriptionId, itemId);
    if (!removed) throw new NotFoundException("Item not found");
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.item.remove",
      entity: "prescription",
      entityId: prescriptionId,
    });
  }

  /** draft → issued. Freezes the record and stamps issued_at (ADR-9). */
  async issue(doctorId: number, prescriptionId: number): Promise<PrescriptionResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    if (row.status === "issued") throw new ConflictException("Prescription already issued");
    if (row.status === "cancelled") throw new ConflictException("Prescription is cancelled");
    const items = await this.prescriptions.listItems(prescriptionId);
    if (items.length === 0) {
      throw new UnprocessableEntityException("Cannot issue a prescription with no items");
    }
    await this.prescriptions.setStatus(doctorId, prescriptionId, "issued", new Date());
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.issue",
      entity: "prescription",
      entityId: prescriptionId,
    });
    return this.getDetail(doctorId, prescriptionId, { audit: false });
  }

  /** Cancellation is a status change, not a content edit — allowed from draft or issued. */
  async cancel(doctorId: number, prescriptionId: number): Promise<PrescriptionResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    if (row.status === "cancelled") throw new ConflictException("Prescription already cancelled");
    await this.prescriptions.setStatus(doctorId, prescriptionId, "cancelled", null);
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.cancel",
      entity: "prescription",
      entityId: prescriptionId,
    });
    return this.getDetail(doctorId, prescriptionId, { audit: false });
  }

  /** Only drafts can be deleted; issued/cancelled are retained records — cancel instead. */
  async remove(doctorId: number, prescriptionId: number): Promise<void> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    if (row.status !== "draft") {
      throw new ConflictException("Only draft prescriptions can be deleted");
    }
    await this.prescriptions.softDelete(doctorId, prescriptionId);
    await this.audit.record({
      actorDoctorId: doctorId,
      action: "prescription.delete",
      entity: "prescription",
      entityId: prescriptionId,
    });
  }

  private async requirePrescription(
    doctorId: number,
    prescriptionId: number,
  ): Promise<Prescription> {
    const row = await this.prescriptions.findById(doctorId, prescriptionId);
    if (!row) throw new NotFoundException("Prescription not found");
    return row;
  }

  private assertDraft(row: Prescription): void {
    if (row.status !== "draft") {
      throw new ConflictException("Issued prescriptions are immutable");
    }
  }

  private toItemValues(i: PrescriptionItemInput) {
    return {
      formularyDrugId: i.formularyDrugId ?? null,
      freeTextDrug: i.freeTextDrug,
      dose: i.dose ?? null,
      doseUnit: i.doseUnit ?? null,
      frequency: i.frequency ?? null,
      route: i.route ?? null,
      duration: i.duration ?? null,
      instructions: i.instructions ?? null,
    };
  }

  private toResponse(p: Prescription, items: PrescriptionItem[]): PrescriptionResponse {
    return {
      prescriptionId: p.prescriptionId,
      patientId: p.patientId,
      diagnosis: p.diagnosis,
      status: p.status,
      issuedAt: p.issuedAt ? p.issuedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      items: items.map((i) => this.toItem(i)),
    };
  }

  private toItem(i: PrescriptionItem): PrescriptionItemResponse {
    return {
      id: i.id,
      formularyDrugId: i.formularyDrugId,
      freeTextDrug: i.freeTextDrug,
      dose: i.dose,
      doseUnit: i.doseUnit,
      frequency: i.frequency,
      route: i.route,
      duration: i.duration,
      instructions: i.instructions,
    };
  }
}
