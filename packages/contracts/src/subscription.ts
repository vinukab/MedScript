import { z } from "zod";
import { accountStatus } from "./common";

/** Subscription/trial status for the app shell + trial banner (ADR-20). */
export const subscriptionStatus = z.object({
  accountStatus,
  trialEndsAt: z.string().nullable(),
  daysLeft: z.number().int().nullable(),
  active: z.boolean(),
  needsPayment: z.boolean(),
});
export type SubscriptionStatus = z.infer<typeof subscriptionStatus>;
