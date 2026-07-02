import { z } from "zod";

/** Account lifecycle states (ADR-20: 7-day trial onboarding). */
export const accountStatus = z.enum([
  "trialing",
  "active",
  "expired",
  "suspended",
]);
export type AccountStatus = z.infer<typeof accountStatus>;

/** User roles (ADR-6: RBAC — doctor + admin for now). */
export const role = z.enum(["doctor", "admin"]);
export type Role = z.infer<typeof role>;
