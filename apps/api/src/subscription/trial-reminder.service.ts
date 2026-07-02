import { Inject, Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { and, eq, gt, isNotNull, isNull, lte } from "drizzle-orm";
import { doctor, type Database } from "@medscript/db";
import { DB } from "../db/db.module";
import { ENV, type Env } from "../config/env";
import { MailerService } from "../mail/mailer.service";
import { trialEndingEmail } from "../mail/templates";

const DAY_MS = 24 * 60 * 60 * 1000;
const REMINDER_LEAD_DAYS = 2;

/**
 * Daily job that reminds doctors their trial is ending soon (ADR-20). Access is
 * time-based and never depends on this job — a missed run only skips an email.
 * The `trial_reminder_sent_at` flag makes it idempotent (one reminder per trial).
 */
@Injectable()
export class TrialReminderService {
  private readonly logger = new Logger(TrialReminderService.name);

  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly mailer: MailerService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async handleCron(): Promise<void> {
    const count = await this.sendDueReminders(new Date());
    if (count > 0) this.logger.log(`Sent ${count} trial-ending reminder(s).`);
  }

  /** Email trialing doctors whose trial ends within the lead window, once each. */
  async sendDueReminders(now: Date): Promise<number> {
    const windowEnd = new Date(now.getTime() + REMINDER_LEAD_DAYS * DAY_MS);
    const due = await this.db
      .select({
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        trialEndsAt: doctor.trialEndsAt,
      })
      .from(doctor)
      .where(
        and(
          eq(doctor.accountStatus, "trialing"),
          isNull(doctor.trialReminderSentAt),
          isNotNull(doctor.trialEndsAt),
          gt(doctor.trialEndsAt, now),
          lte(doctor.trialEndsAt, windowEnd),
        ),
      );

    const activateUrl = `${this.env.FRONTEND_URL}/account-activation`;
    for (const d of due) {
      if (!d.trialEndsAt) continue;
      const daysLeft = Math.max(
        0,
        Math.ceil((d.trialEndsAt.getTime() - now.getTime()) / DAY_MS),
      );
      const { subject, html } = trialEndingEmail(d.name, daysLeft, activateUrl);
      await this.mailer.send(d.email, subject, html);
      await this.db
        .update(doctor)
        .set({ trialReminderSentAt: now })
        .where(eq(doctor.doctorId, d.doctorId));
    }
    return due.length;
  }
}
