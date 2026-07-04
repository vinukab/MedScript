import { sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  serial,
  integer,
  varchar,
  text,
  timestamp,
  date,
  jsonb,
  boolean,
  numeric,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** RBAC roles (ADR-6). */
export const roleEnum = pgEnum("role", ["doctor", "admin"]);

/** Account lifecycle incl. 7-day trial (ADR-20). */
export const accountStatusEnum = pgEnum("account_status", [
  "trialing",
  "active",
  "expired",
  "suspended",
]);

/** Doctor — the tenant/owner (ADR-4 identity, ADR-8 tenancy), soft-deleted (ADR-9). */
export const doctor = pgTable("doctor", {
  doctorId: serial("doctor_id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 80 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("doctor"),
  // Unique SLMC number anchors one-trial-per-doctor (ADR-20).
  medicalRegNo: varchar("medical_reg_no", { length: 50 }).notNull().unique(),
  qualification: varchar("qualification", { length: 50 }),
  registrationCouncil: varchar("registration_council", { length: 100 }).default("SLMC"),
  hospitalOrClinicName: varchar("hospital_or_clinic_name", { length: 120 }),
  hospitalOrClinicAddress: text("hospital_or_clinic_address"),
  hospitalOrClinicPhone: varchar("hospital_or_clinic_phone", { length: 30 }),
  phoneNumber: varchar("phone_number", { length: 30 }),
  accountStatus: accountStatusEnum("account_status").notNull().default("trialing"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  trialStartedAt: timestamp("trial_started_at", { withTimezone: true }),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
  trialReminderSentAt: timestamp("trial_reminder_sent_at", { withTimezone: true }),
  paymentCompletedAt: timestamp("payment_completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

/** Session — server-side store of refresh-token hashes for real revocation (ADR-5). */
export const session = pgTable(
  "session",
  {
    sessionId: uuid("session_id").defaultRandom().primaryKey(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId, { onDelete: "cascade" }),
    refreshTokenHash: text("refresh_token_hash").notNull(),
    userAgent: text("user_agent"),
    ip: varchar("ip", { length: 64 }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_session_doctor").on(t.doctorId)],
);

/** Password reset — hashed, single-use tokens (ADR-19 hardening of the prototype). */
export const passwordReset = pgTable(
  "password_reset",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_password_reset_doctor").on(t.doctorId),
    index("idx_password_reset_token").on(t.tokenHash),
  ],
);

/** Email verification — hashed, single-use tokens (ADR-19/20). */
export const emailVerification = pgTable(
  "email_verification",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_email_verification_doctor").on(t.doctorId),
    index("idx_email_verification_token").on(t.tokenHash),
  ],
);

export const sexEnum = pgEnum("sex", ["male", "female", "other"]);
export const allergySeverityEnum = pgEnum("allergy_severity", ["mild", "moderate", "severe"]);
export const conditionStatusEnum = pgEnum("condition_status", ["active", "resolved"]);

/** Patient — doctor-owned, per-doctor tenancy, soft-deleted (ADR-8/9). */
export const patient = pgTable(
  "patient",
  {
    patientId: serial("patient_id").primaryKey(),
    // No cascade: deleting a doctor must never destroy medical records (ADR-9).
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 30 }),
    dob: date("dob"),
    sex: sexEnum("sex"),
    notes: text("notes"),
    // "No Known Drug Allergies" — an affirmative "reviewed, none" distinct from
    // "never recorded", so the safety engine can tell the two apart (ADR-12).
    noKnownAllergies: boolean("no_known_allergies").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("idx_patient_doctor").on(t.doctorId),
    // Phone unique per-doctor, not globally (ADR-8); partial so soft-deleted and
    // phone-less rows never collide.
    uniqueIndex("uq_patient_doctor_phone")
      .on(t.doctorId, t.phone)
      .where(sql`${t.deletedAt} is null and ${t.phone} is not null`),
  ],
);

export const patientAllergy = pgTable(
  "patient_allergy",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: integer("patient_id")
      .notNull()
      .references(() => patient.patientId),
    substance: varchar("substance", { length: 120 }).notNull(),
    reaction: varchar("reaction", { length: 200 }),
    severity: allergySeverityEnum("severity"),
    notedAt: timestamp("noted_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("idx_patient_allergy_patient").on(t.patientId)],
);

export const patientCondition = pgTable(
  "patient_condition",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: integer("patient_id")
      .notNull()
      .references(() => patient.patientId),
    condition: varchar("condition", { length: 160 }).notNull(),
    status: conditionStatusEnum("status").notNull().default("active"),
    notedAt: timestamp("noted_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("idx_patient_condition_patient").on(t.patientId)],
);

/** Payment status for PayHere activation (matches the prototype's values). */
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "success",
  "failed",
  "cancelled",
]);

/**
 * Payment transaction — records a PayHere activation order (matches the prototype
 * schema). order_id is echoed by PayHere; the notify webhook verifies the
 * signature, stores the raw response, and activates the doctor on success. Unique
 * order_id gives the webhook idempotency.
 */
export const paymentTransaction = pgTable(
  "payment_transaction",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: varchar("order_id", { length: 100 }).notNull().unique(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("LKR"),
    paymentType: varchar("payment_type", { length: 50 }).notNull().default("account_activation"),
    status: paymentStatusEnum("status").notNull().default("pending"),
    statusCode: integer("status_code"),
    payherePaymentId: varchar("payhere_payment_id", { length: 100 }),
    paymentMethod: varchar("payment_method", { length: 50 }),
    payhereResponse: jsonb("payhere_response"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_payment_doctor").on(t.doctorId),
    index("idx_payment_status").on(t.status),
  ],
);

/** Audit log — who did/read what, when (ADR-10). Append-only by convention. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorDoctorId: integer("actor_doctor_id").references(() => doctor.doctorId),
    action: varchar("action", { length: 60 }).notNull(),
    entity: varchar("entity", { length: 60 }).notNull(),
    entityId: varchar("entity_id", { length: 64 }),
    before: jsonb("before"),
    after: jsonb("after"),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_audit_entity").on(t.entity, t.entityId),
    index("idx_audit_actor").on(t.actorDoctorId),
  ],
);

/** Interaction severity, drives how prominently a warning is shown (ADR-12). */
export const interactionSeverityEnum = pgEnum("interaction_severity", [
  "minor",
  "moderate",
  "major",
]);

/**
 * Formulary drug — the admin/ingestion-owned catalog (ADR-11), NOT doctor-editable
 * like the prototype's medicine table. `source`/`version` track provenance so a
 * licensed source can be swapped in later.
 */
export const formularyDrug = pgTable(
  "formulary_drug",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 160 }).notNull().unique(),
    genericName: varchar("generic_name", { length: 160 }).notNull(),
    atcCode: varchar("atc_code", { length: 16 }),
    drugClass: varchar("drug_class", { length: 120 }),
    forms: jsonb("forms").$type<string[]>().notNull().default([]),
    strengths: jsonb("strengths").$type<string[]>().notNull().default([]),
    indications: text("indications"),
    cautions: text("cautions"),
    contraindications: text("contraindications"),
    source: varchar("source", { length: 120 }).notNull(),
    version: varchar("version", { length: 40 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_formulary_drug_generic").on(t.genericName)],
);

/** Active ingredient(s) of a drug — enables cross-brand interaction/allergy checks (ADR-12). */
export const drugIngredient = pgTable(
  "drug_ingredient",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    drugId: integer("drug_id")
      .notNull()
      .references(() => formularyDrug.id),
    ingredient: varchar("ingredient", { length: 120 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_drug_ingredient").on(t.drugId, t.ingredient),
    index("idx_drug_ingredient_ingredient").on(t.ingredient),
  ],
);

/**
 * Ingredient-level interaction pair (ADR-12). Stored with ingredient_a <= ingredient_b
 * so a pair has one canonical row; the engine looks up pairs among a prescription's
 * ingredients.
 */
export const drugInteraction = pgTable(
  "drug_interaction",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ingredientA: varchar("ingredient_a", { length: 120 }).notNull(),
    ingredientB: varchar("ingredient_b", { length: 120 }).notNull(),
    severity: interactionSeverityEnum("severity").notNull(),
    mechanism: text("mechanism"),
    advice: text("advice"),
  },
  (t) => [uniqueIndex("uq_drug_interaction_pair").on(t.ingredientA, t.ingredientB)],
);

/** Prescription lifecycle (ADR-9): a draft is editable; issuing freezes it. */
export const prescriptionStatusEnum = pgEnum("prescription_status", [
  "draft",
  "issued",
  "cancelled",
]);

/**
 * Prescription — doctor-owned, tied to a patient. Immutable once issued (ADR-9):
 * the service rejects edits after status leaves "draft". Soft-deleted.
 */
export const prescription = pgTable(
  "prescription",
  {
    prescriptionId: serial("prescription_id").primaryKey(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctor.doctorId),
    patientId: integer("patient_id")
      .notNull()
      .references(() => patient.patientId),
    diagnosis: text("diagnosis"),
    status: prescriptionStatusEnum("status").notNull().default("draft"),
    issuedAt: timestamp("issued_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("idx_prescription_doctor").on(t.doctorId),
    index("idx_prescription_patient").on(t.patientId),
  ],
);

/**
 * Prescription item — one prescribed drug line. formulary_drug_id is left FK-less
 * until the formulary lands (P3/ADR-11); free_text_drug carries it meanwhile.
 * Items only change while the parent is a draft, so no soft-delete here.
 */
export const prescriptionItem = pgTable(
  "prescription_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    prescriptionId: integer("prescription_id")
      .notNull()
      .references(() => prescription.prescriptionId),
    formularyDrugId: integer("formulary_drug_id").references(() => formularyDrug.id),
    freeTextDrug: varchar("free_text_drug", { length: 200 }),
    dose: varchar("dose", { length: 50 }),
    doseUnit: varchar("dose_unit", { length: 30 }),
    frequency: varchar("frequency", { length: 50 }),
    route: varchar("route", { length: 50 }),
    duration: varchar("duration", { length: 50 }),
    instructions: text("instructions"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("idx_prescription_item_prescription").on(t.prescriptionId)],
);

export type Doctor = typeof doctor.$inferSelect;
export type NewDoctor = typeof doctor.$inferInsert;
export type Session = typeof session.$inferSelect;
export type PasswordReset = typeof passwordReset.$inferSelect;
export type EmailVerification = typeof emailVerification.$inferSelect;
export type Patient = typeof patient.$inferSelect;
export type NewPatient = typeof patient.$inferInsert;
export type PatientAllergy = typeof patientAllergy.$inferSelect;
export type NewPatientAllergy = typeof patientAllergy.$inferInsert;
export type PatientCondition = typeof patientCondition.$inferSelect;
export type NewPatientCondition = typeof patientCondition.$inferInsert;
export type AuditLog = typeof auditLog.$inferSelect;
export type NewAuditLog = typeof auditLog.$inferInsert;
export type PaymentTransaction = typeof paymentTransaction.$inferSelect;
export type NewPaymentTransaction = typeof paymentTransaction.$inferInsert;
export type Prescription = typeof prescription.$inferSelect;
export type NewPrescription = typeof prescription.$inferInsert;
export type PrescriptionItem = typeof prescriptionItem.$inferSelect;
export type NewPrescriptionItem = typeof prescriptionItem.$inferInsert;
export type FormularyDrug = typeof formularyDrug.$inferSelect;
export type NewFormularyDrug = typeof formularyDrug.$inferInsert;
export type DrugIngredient = typeof drugIngredient.$inferSelect;
export type NewDrugIngredient = typeof drugIngredient.$inferInsert;
export type DrugInteraction = typeof drugInteraction.$inferSelect;
export type NewDrugInteraction = typeof drugInteraction.$inferInsert;
