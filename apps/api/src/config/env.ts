import { z } from "zod";

/** Environment schema, validated at boot — no insecure fallbacks (ADR-14). */
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DB_POOL_MAX: z.coerce.number().int().positive().max(100).default(10),
  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be >= 16 chars"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be >= 16 chars"),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(90),
  TRIAL_DAYS: z.coerce.number().int().positive().default(7),
  COOKIE_DOMAIN: z.string().optional(),

  // SMTP_USER/SMTP_PASS optional — unset means emails are logged, not sent (ADR-19).
  SMTP_HOST: z.string().default("mail.postale.io"),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default("MedScript <hello@medscript.lk>"),
  FRONTEND_URL: z.string().default("http://localhost:5173"),
  EMAIL_VERIFICATION_TTL_HOURS: z.coerce.number().int().positive().default(24),

  // PayHere activation payment (same config keys as the prototype). Optional —
  // when creds are unset, activation returns 503 (graceful, like mail).
  PAYHERE_MERCHANT_ID: z.string().optional(),
  PAYHERE_MERCHANT_SECRET: z.string().optional(),
  PAYHERE_MODE: z.enum(["sandbox", "live"]).default("sandbox"),
  PAYHERE_CURRENCY: z.string().default("LKR"),
  ACCOUNT_ACTIVATION_FEE: z.string().default("75000"),
  // API's own public base URL — PayHere calls ${BACKEND_URL}/payment/notify.
  BACKEND_URL: z.string().default("http://localhost:4000"),
});

export type Env = z.infer<typeof envSchema>;

/** DI token for the validated env object. */
export const ENV = Symbol("ENV");

export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return parsed.data;
}
