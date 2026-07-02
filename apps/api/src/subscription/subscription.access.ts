import type { AccountStatus, SubscriptionStatus } from "@medscript/contracts";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SubscriptionInput {
  accountStatus: AccountStatus;
  trialEndsAt: Date | null;
}

export type AccessDecision =
  | { allowed: true }
  | { allowed: false; reason: "payment_required" | "suspended" };

/** Trial grants access only while it hasn't elapsed (time-based, ADR-20). */
function trialActive(input: SubscriptionInput, now: Date): boolean {
  return (
    input.accountStatus === "trialing" &&
    input.trialEndsAt !== null &&
    now < input.trialEndsAt
  );
}

export function hasFullAccess(input: SubscriptionInput, now: Date): boolean {
  return input.accountStatus === "active" || trialActive(input, now);
}

/**
 * Pure access decision — the guard's brain (kept separate so it's unit-testable).
 * active/valid-trial → full access; lapsed trial or expired → read-only
 * (writes require payment); suspended → blocked entirely.
 */
export function evaluateAccess(
  input: SubscriptionInput,
  now: Date,
  isReadOnly: boolean,
): AccessDecision {
  if (input.accountStatus === "suspended") {
    return { allowed: false, reason: "suspended" };
  }
  if (hasFullAccess(input, now)) return { allowed: true };
  if (isReadOnly) return { allowed: true };
  return { allowed: false, reason: "payment_required" };
}

/** Status summary for the frontend trial banner. */
export function computeStatus(
  input: SubscriptionInput,
  now: Date,
): SubscriptionStatus {
  const active = hasFullAccess(input, now);
  const needsPayment = !active && input.accountStatus !== "suspended";
  const daysLeft =
    input.accountStatus === "trialing" && input.trialEndsAt !== null
      ? Math.max(
          0,
          Math.ceil((input.trialEndsAt.getTime() - now.getTime()) / DAY_MS),
        )
      : null;
  return {
    accountStatus: input.accountStatus,
    trialEndsAt: input.trialEndsAt ? input.trialEndsAt.toISOString() : null,
    daysLeft,
    active,
    needsPayment,
  };
}
