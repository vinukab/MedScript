import { z } from "zod";
import { interactionSeverity } from "./formulary";

export const prescriptionStatus = z.enum(["draft", "issued", "cancelled"]);
export type PrescriptionStatus = z.infer<typeof prescriptionStatus>;

/**
 * One prescribed drug line. Until the formulary lands (P3), the drug is named as
 * free text; formularyDrugId is reserved for when items link to the catalog.
 */
export const prescriptionItemInput = z.object({
  formularyDrugId: z.number().int().positive().optional(),
  freeTextDrug: z.string().min(1).max(200),
  dose: z.string().max(50).optional(),
  doseUnit: z.string().max(30).optional(),
  frequency: z.string().max(50).optional(),
  route: z.string().max(50).optional(),
  duration: z.string().max(50).optional(),
  instructions: z.string().max(500).optional(),
});
export type PrescriptionItemInput = z.infer<typeof prescriptionItemInput>;

/** Create a draft. Items are optional here and can be added before issuing. */
export const createPrescriptionInput = z.object({
  patientId: z.number().int().positive(),
  diagnosis: z.string().max(500).optional(),
  items: z.array(prescriptionItemInput).max(50).optional(),
});
export type CreatePrescriptionInput = z.infer<typeof createPrescriptionInput>;

/** Draft-only edits to the prescription header. */
export const updatePrescriptionInput = z
  .object({ diagnosis: z.string().max(500).nullable() })
  .refine((v) => Object.keys(v).length > 0, {
    message: "At least one field is required",
  });
export type UpdatePrescriptionInput = z.infer<typeof updatePrescriptionInput>;

export const listPrescriptionsQuery = z.object({
  patientId: z.coerce.number().int().positive().optional(),
  status: prescriptionStatus.optional(),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListPrescriptionsQuery = z.infer<typeof listPrescriptionsQuery>;

export const prescriptionItemResponse = z.object({
  id: z.string().uuid(),
  formularyDrugId: z.number().int().nullable(),
  freeTextDrug: z.string().nullable(),
  dose: z.string().nullable(),
  doseUnit: z.string().nullable(),
  frequency: z.string().nullable(),
  route: z.string().nullable(),
  duration: z.string().nullable(),
  instructions: z.string().nullable(),
});
export type PrescriptionItemResponse = z.infer<typeof prescriptionItemResponse>;

export const prescriptionResponse = z.object({
  prescriptionId: z.number().int().positive(),
  patientId: z.number().int().positive(),
  diagnosis: z.string().nullable(),
  status: prescriptionStatus,
  issuedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  items: z.array(prescriptionItemResponse),
});
export type PrescriptionResponse = z.infer<typeof prescriptionResponse>;

/** List rows carry the patient name + an item count, but not the full item set. */
export const prescriptionSummary = prescriptionResponse
  .omit({ items: true })
  .extend({
    patientName: z.string(),
    itemCount: z.number().int().nonnegative(),
  });
export type PrescriptionSummary = z.infer<typeof prescriptionSummary>;

export const listPrescriptionsResponse = z.object({
  items: z.array(prescriptionSummary),
  nextCursor: z.number().int().positive().nullable(),
});
export type ListPrescriptionsResponse = z.infer<typeof listPrescriptionsResponse>;

// --- Safety engine (ADR-12) ---

export const safetyCategory = z.enum(["allergy", "interaction", "duplicate", "advisory"]);
export type SafetyCategory = z.infer<typeof safetyCategory>;

export const safetyWarning = z.object({
  category: safetyCategory,
  severity: interactionSeverity,
  message: z.string(),
  detail: z.string().nullable(),
});
export type SafetyWarning = z.infer<typeof safetyWarning>;

export const safetyReport = z.object({
  warnings: z.array(safetyWarning),
  /** True if any warning is serious enough to require an override to issue. */
  requiresOverride: z.boolean(),
});
export type SafetyReport = z.infer<typeof safetyReport>;

/** Issuing may pass override:true to proceed despite blocking warnings (audited). */
export const issuePrescriptionInput = z.object({
  override: z.boolean().optional(),
});
export type IssuePrescriptionInput = z.infer<typeof issuePrescriptionInput>;
