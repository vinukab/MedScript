import { Inject, Injectable, Logger } from "@nestjs/common";
import { auditLog, type Database } from "@medscript/db";
import { DB } from "../db/db.module";

export interface AuditEntry {
  actorDoctorId: number | null;
  action: string;
  entity: string;
  entityId?: string | number | null;
  before?: unknown;
  after?: unknown;
}

/**
 * Writes to the audit_log (ADR-10). Failures are logged and swallowed —
 * auditing must never break the request it records.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@Inject(DB) private readonly db: Database) {}

  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.db.insert(auditLog).values({
        actorDoctorId: entry.actorDoctorId,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId == null ? null : String(entry.entityId),
        before: entry.before ?? null,
        after: entry.after ?? null,
      });
    } catch (err) {
      this.logger.error(
        `Failed to write audit entry (${entry.action} ${entry.entity})`,
        err instanceof Error ? err.stack : String(err),
      );
    }
  }
}
