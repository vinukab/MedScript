import {
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import type { Prescription, PrescriptionItem } from "@medscript/db";
import type {
  CreatePrescriptionInput,
  IssuePrescriptionInput,
  ListPrescriptionsQuery,
  ListPrescriptionsResponse,
  PrescriptionItemInput,
  PrescriptionItemResponse,
  PrescriptionResponse,
  SafetyReport,
  UpdatePrescriptionInput,
} from "@medscript/contracts";
import {
  evaluateSafety,
  hasBlockingWarnings,
  type FormularyProvider,
  type SafetyItem,
} from "@medscript/formulary";
import { PrescriptionRepository } from "./prescription.repository";
import { PatientRepository } from "../patients/patient.repository";
import { AuditService } from "../audit/audit.service";
import { FORMULARY_PROVIDER } from "../formulary/formulary.tokens";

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
    @Inject(FORMULARY_PROVIDER) private readonly formulary: FormularyProvider,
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
        patientName: r.patientName,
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

  /**
   * Computes the safety report for a prescription (ADR-12) — drug-allergy,
   * interaction and duplicate-therapy checks + advisories. A pure read; the
   * engine itself does no I/O, this method just gathers the inputs.
   */
  async getSafety(doctorId: number, prescriptionId: number): Promise<SafetyReport> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    const items = await this.prescriptions.listItems(prescriptionId);

    // Resolve ingredients for catalog-linked items in one query.
    const drugIds = items
      .map((i) => i.formularyDrugId)
      .filter((id): id is number => id != null);
    const ingredientMap = await this.formulary.getIngredients(drugIds);

    const safetyItems: SafetyItem[] = items.map((i) => {
      const ingredients = i.formularyDrugId
        ? (ingredientMap.get(i.formularyDrugId) ?? [])
        : [];
      return {
        name: i.freeTextDrug ?? `drug #${i.formularyDrugId ?? "?"}`,
        ingredients,
        matched: i.formularyDrugId != null && ingredients.length > 0,
      };
    });

    const [patient, allergyRows] = await Promise.all([
      this.patients.findById(doctorId, row.patientId),
      this.patients.listAllergies(row.patientId),
    ]);
    const allergies = allergyRows.map((a) => a.substance);
    const allergiesReviewed = allergies.length > 0 || (patient?.noKnownAllergies ?? false);

    const allIngredients = [...new Set(safetyItems.flatMap((i) => i.ingredients))];
    const interactions = await this.formulary.findInteractions(allIngredients);

    const warnings = evaluateSafety({ items: safetyItems, allergies, allergiesReviewed, interactions });
    return { warnings, requiresOverride: hasBlockingWarnings(warnings) };
  }

  /** draft → issued. Runs the safety gate, then freezes the record (ADR-9/12). */
  async issue(
    doctorId: number,
    prescriptionId: number,
    input: IssuePrescriptionInput = {},
  ): Promise<PrescriptionResponse> {
    const row = await this.requirePrescription(doctorId, prescriptionId);
    if (row.status === "issued") throw new ConflictException("Prescription already issued");
    if (row.status === "cancelled") throw new ConflictException("Prescription is cancelled");
    const items = await this.prescriptions.listItems(prescriptionId);
    if (items.length === 0) {
      throw new UnprocessableEntityException("Cannot issue a prescription with no items");
    }

    // Safety gate: blocking warnings require an explicit override to proceed.
    const report = await this.getSafety(doctorId, prescriptionId);
    const overridden = report.requiresOverride && input.override === true;
    if (report.requiresOverride && !input.override) {
      throw new HttpException(
        {
          code: "safety_warnings",
          message: "Resolve or override the safety warnings before issuing.",
          warnings: report.warnings,
        },
        HttpStatus.CONFLICT,
      );
    }

    await this.prescriptions.setStatus(doctorId, prescriptionId, "issued", new Date());
    await this.audit.record({
      actorDoctorId: doctorId,
      action: overridden ? "prescription.issue.override" : "prescription.issue",
      entity: "prescription",
      entityId: prescriptionId,
      // Record what was overridden — a clinician consciously accepted these (ADR-12).
      after: report.warnings.length > 0 ? { warnings: report.warnings } : undefined,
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
