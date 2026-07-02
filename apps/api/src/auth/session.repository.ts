import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { session, type Database, type Session } from "@medscript/db";
import { DB } from "../db/db.module";

/** Server-side refresh-token sessions — the basis for real revocation (ADR-5). */
@Injectable()
export class SessionRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async create(values: {
    sessionId: string;
    doctorId: number;
    refreshTokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.db.insert(session).values(values);
  }

  async findById(id: string): Promise<Session | null> {
    const [row] = await this.db
      .select()
      .from(session)
      .where(eq(session.sessionId, id))
      .limit(1);
    return row ?? null;
  }

  async revoke(id: string): Promise<void> {
    await this.db
      .update(session)
      .set({ revokedAt: new Date() })
      .where(eq(session.sessionId, id));
  }

  async updateHash(id: string, refreshTokenHash: string): Promise<void> {
    await this.db
      .update(session)
      .set({ refreshTokenHash })
      .where(eq(session.sessionId, id));
  }
}
