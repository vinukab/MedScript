import { z } from "zod";
import { prescriptionStatus } from "./prescription";

export const sex = z.enum(["male", "female", "other"]);
export type Sex = z.infer<typeof sex>;

export const allergySeverity = z.enum(["mild", "moderate", "severe"]);
export type AllergySeverity = z.infer<typeof allergySeverity>;

export const conditionStatus = z.enum(["active", "resolved"]);
export type ConditionStatus = z.infer<typeof conditionStatus>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

export const createPatientInput = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().min(3).max(30).optional(),
  dob: isoDate.optional(),
  sex: sex.optional(),
  notes: z.string().max(2000).optional(),
  /** Set true to affirm "reviewed, no known drug allergies" (ADR-12). */
  noKnownAllergies: z.boolean().optional(),
});
export type CreatePatientInput = z.infer<typeof createPatientInput>;

/** Partial update; at least one field required. */
export const updatePatientInput = createPatientInput
  .partial()
  .refine((v) => Object.keys(v).length > 0, {
    message: "At least one field is required",
  });
export type UpdatePatientInput = z.infer<typeof updatePatientInput>;

export const createAllergyInput = z.object({
  substance: z.string().min(1).max(120),
  reaction: z.string().max(200).optional(),
  severity: allergySeverity.optional(),
});
export type CreateAllergyInput = z.infer<typeof createAllergyInput>;

export const createConditionInput = z.object({
  condition: z.string().min(1).max(160),
  status: conditionStatus.default("active"),
});
export type CreateConditionInput = z.infer<typeof createConditionInput>;

export const updateConditionInput = z.object({
  status: conditionStatus,
});
export type UpdateConditionInput = z.infer<typeof updateConditionInput>;

export const listPatientsQuery = z.object({
  search: z.string().max(120).optional(),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListPatientsQuery = z.infer<typeof listPatientsQuery>;

export const patientResponse = z.object({
  patientId: z.number().int().positive(),
  name: z.string(),
  phone: z.string().nullable(),
  dob: z.string().nullable(),
  sex: sex.nullable(),
  notes: z.string().nullable(),
  noKnownAllergies: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PatientResponse = z.infer<typeof patientResponse>;

export const allergyResponse = z.object({
  id: z.string().uuid(),
  substance: z.string(),
  reaction: z.string().nullable(),
  severity: allergySeverity.nullable(),
  notedAt: z.string(),
});
export type AllergyResponse = z.infer<typeof allergyResponse>;

export const conditionResponse = z.object({
  id: z.string().uuid(),
  condition: z.string(),
  status: conditionStatus,
  notedAt: z.string(),
});
export type ConditionResponse = z.infer<typeof conditionResponse>;

/** Patient profile + current safety context (§6.2). */
export const patientDetailResponse = patientResponse.extend({
  allergies: z.array(allergyResponse),
  conditions: z.array(conditionResponse),
});
export type PatientDetailResponse = z.infer<typeof patientDetailResponse>;

export const listPatientsResponse = z.object({
  items: z.array(patientResponse),
  nextCursor: z.number().int().positive().nullable(),
});
export type ListPatientsResponse = z.infer<typeof listPatientsResponse>;

// --- Patient history timeline (§6.2) ---

/** A prescribed drug as shown on the timeline (display-oriented subset). */
export const historyMedicine = z.object({
  name: z.string(),
  dose: z.string().nullable(),
  doseUnit: z.string().nullable(),
  frequency: z.string().nullable(),
  route: z.string().nullable(),
  duration: z.string().nullable(),
  instructions: z.string().nullable(),
});
export type HistoryMedicine = z.infer<typeof historyMedicine>;

/** One timeline entry. `type` leaves room for non-prescription events later. */
export const historyEntry = z.object({
  type: z.literal("prescription"),
  prescriptionId: z.number().int().positive(),
  status: prescriptionStatus,
  issuedAt: z.string().nullable(),
  diagnosis: z.string().nullable(),
  medicines: z.array(historyMedicine),
});
export type HistoryEntry = z.infer<typeof historyEntry>;

export const patientHistoryQuery = z.object({
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PatientHistoryQuery = z.infer<typeof patientHistoryQuery>;

export const patientHistoryResponse = z.object({
  items: z.array(historyEntry),
  nextCursor: z.number().int().positive().nullable(),
});
export type PatientHistoryResponse = z.infer<typeof patientHistoryResponse>;
