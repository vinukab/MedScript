import {
  pgTable,
  pgEnum,
  serial,
  integer,
  varchar,
  text,
  timestamp,
  uuid,
  index,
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

/**
 * Doctor — the tenant/owner (ADR-4 identity = doctor_id, ADR-8 per-doctor tenancy).
 * Soft-deleted via deleted_at (ADR-9); audit columns everywhere.
 */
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

/**
 * Session — server-side refresh-token store enabling real revocation (ADR-5).
 * We store only a hash of the refresh token, never the token itself.
 */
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

export type Doctor = typeof doctor.$inferSelect;
export type NewDoctor = typeof doctor.$inferInsert;
export type Session = typeof session.$inferSelect;
export type PasswordReset = typeof passwordReset.$inferSelect;
export type EmailVerification = typeof emailVerification.$inferSelect;
