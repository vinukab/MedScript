import { z } from "zod";
import { accountStatus } from "./common";

/** Subscription/trial status for the app shell + trial banner (ADR-20). */
export const subscriptionStatus = z.object({
  accountStatus,
  trialEndsAt: z.string().nullable(),
  /** Whole days left in the trial, or null when not trialing. */
  daysLeft: z.number().int().nullable(),
  /** True if the doctor currently has full (write) access. */
  active: z.boolean(),
  /** True if activation payment is required to regain write access. */
  needsPayment: z.boolean(),
});
export type SubscriptionStatus = z.infer<typeof subscriptionStatus>;
