import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { doctor, type Database } from "@medscript/db";
import type { SubscriptionStatus } from "@medscript/contracts";
import { DB } from "../db/db.module";
import { computeStatus, type SubscriptionInput } from "./subscription.access";

@Injectable()
export class SubscriptionService {
  constructor(@Inject(DB) private readonly db: Database) {}

  /** Minimal read of the fields needed for an access decision. */
  async getInput(doctorId: number): Promise<SubscriptionInput | null> {
    const [row] = await this.db
      .select({
        accountStatus: doctor.accountStatus,
        trialEndsAt: doctor.trialEndsAt,
      })
      .from(doctor)
      .where(eq(doctor.doctorId, doctorId))
      .limit(1);
    return row ?? null;
  }

  async getStatus(doctorId: number): Promise<SubscriptionStatus> {
    const input = await this.getInput(doctorId);
    if (!input) throw new UnauthorizedException("Doctor not found");
    return computeStatus(input, new Date());
  }
}
