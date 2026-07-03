import { Inject, Injectable, Logger } from "@nestjs/common";
import nodemailer, { type Transporter } from "nodemailer";
import { ENV, type Env } from "../config/env";

/** Transactional mail via Postale.io; logs instead of sending when SMTP creds are absent (ADR-19). */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly transporter: Transporter | null;

  constructor(@Inject(ENV) private readonly env: Env) {
    if (env.SMTP_USER && env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465, // implicit TLS on 465, STARTTLS on 587
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      });
    } else {
      this.transporter = null;
      this.logger.warn("SMTP not configured — emails will be logged, not sent.");
    }
  }

  async send(to: string, subject: string, html: string): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`[mail disabled] to=${to} subject="${subject}"`);
      return;
    }
    try {
      await this.transporter.sendMail({ from: this.env.MAIL_FROM, to, subject, html });
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}: ${(err as Error).message}`);
    }
  }
}
