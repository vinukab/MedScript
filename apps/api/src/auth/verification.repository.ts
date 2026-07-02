import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import {
  emailVerification,
  type Database,
  type EmailVerification,
} from "@medscript/db";
import { DB } from "../db/db.module";

/** Data-access for email verification tokens (hashed, single-use — ADR-19/20). */
@Injectable()
export class EmailVerificationRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async create(values: {
    doctorId: number;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.db.insert(emailVerification).values(values);
  }

  async findByHash(tokenHash: string): Promise<EmailVerification | null> {
    const [row] = await this.db
      .select()
      .from(emailVerification)
      .where(eq(emailVerification.tokenHash, tokenHash))
      .limit(1);
    return row ?? null;
  }

  async markUsed(id: string): Promise<void> {
    await this.db
      .update(emailVerification)
      .set({ usedAt: new Date() })
      .where(eq(emailVerification.id, id));
  }
}
