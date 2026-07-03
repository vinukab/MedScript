import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from "@nestjs/common";
import { sql } from "drizzle-orm";
import type { Database } from "@medscript/db";
import { DB } from "../db/db.module";

@Controller("health")
export class HealthController {
  constructor(@Inject(DB) private readonly db: Database) {}

  /** Liveness + DB readiness. Returns 503 if the database is unreachable. */
  @Get()
  async check(): Promise<{ status: string; service: string; db: string; ts: string }> {
    let dbStatus = "up";
    try {
      await this.db.execute(sql`select 1`);
    } catch {
      dbStatus = "down";
    }
    const body = {
      status: dbStatus === "up" ? "ok" : "degraded",
      service: "medscript-api",
      db: dbStatus,
      ts: new Date().toISOString(),
    };
    if (dbStatus === "down") throw new ServiceUnavailableException(body);
    return body;
  }
}
