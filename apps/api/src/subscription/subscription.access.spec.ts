import { describe, it, expect } from "vitest";
import {
  evaluateAccess,
  computeStatus,
  hasFullAccess,
  type SubscriptionInput,
} from "./subscription.access";

const NOW = new Date("2026-07-03T00:00:00Z");
const inDays = (d: number) => new Date(NOW.getTime() + d * 86_400_000);

const active: SubscriptionInput = { accountStatus: "active", trialEndsAt: null };
const trialingValid: SubscriptionInput = { accountStatus: "trialing", trialEndsAt: inDays(3) };
const trialingLapsed: SubscriptionInput = { accountStatus: "trialing", trialEndsAt: inDays(-1) };
const expired: SubscriptionInput = { accountStatus: "expired", trialEndsAt: inDays(-5) };
const suspended: SubscriptionInput = { accountStatus: "suspended", trialEndsAt: null };

describe("evaluateAccess", () => {
  it("active: writes and reads allowed", () => {
    expect(evaluateAccess(active, NOW, false).allowed).toBe(true);
    expect(evaluateAccess(active, NOW, true).allowed).toBe(true);
  });

  it("trialing within window: full access", () => {
    expect(evaluateAccess(trialingValid, NOW, false).allowed).toBe(true);
  });

  it("trialing after window: reads allowed, writes need payment", () => {
    expect(evaluateAccess(trialingLapsed, NOW, true).allowed).toBe(true);
    const write = evaluateAccess(trialingLapsed, NOW, false);
    expect(write.allowed).toBe(false);
    if (!write.allowed) expect(write.reason).toBe("payment_required");
  });

  it("expired: reads allowed, writes need payment", () => {
    expect(evaluateAccess(expired, NOW, true).allowed).toBe(true);
    const write = evaluateAccess(expired, NOW, false);
    expect(write.allowed).toBe(false);
    if (!write.allowed) expect(write.reason).toBe("payment_required");
  });

  it("suspended: blocked for both reads and writes", () => {
    for (const readOnly of [true, false]) {
      const d = evaluateAccess(suspended, NOW, readOnly);
      expect(d.allowed).toBe(false);
      if (!d.allowed) expect(d.reason).toBe("suspended");
    }
  });

  it("trialing with null trialEndsAt is not full access", () => {
    expect(hasFullAccess({ accountStatus: "trialing", trialEndsAt: null }, NOW)).toBe(false);
  });
});

describe("computeStatus", () => {
  it("active → active, no payment needed", () => {
    const s = computeStatus(active, NOW);
    expect(s.active).toBe(true);
    expect(s.needsPayment).toBe(false);
    expect(s.daysLeft).toBeNull();
  });

  it("trialing → daysLeft rounded up, active", () => {
    const s = computeStatus({ accountStatus: "trialing", trialEndsAt: inDays(3) }, NOW);
    expect(s.active).toBe(true);
    expect(s.daysLeft).toBe(3);
    expect(s.needsPayment).toBe(false);
  });

  it("expired → needs payment, not active", () => {
    const s = computeStatus(expired, NOW);
    expect(s.active).toBe(false);
    expect(s.needsPayment).toBe(true);
  });

  it("suspended → not active, does not prompt payment", () => {
    const s = computeStatus(suspended, NOW);
    expect(s.active).toBe(false);
    expect(s.needsPayment).toBe(false);
  });
});
