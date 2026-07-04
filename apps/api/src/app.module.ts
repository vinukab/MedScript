import { Module } from "@nestjs/common";
import { APP_GUARD, APP_FILTER } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { ConfigModule } from "./config/config.module";
import { ENV, type Env } from "./config/env";
import { DbModule } from "./db/db.module";
import { MailModule } from "./mail/mail.module";
import { AuditModule } from "./audit/audit.module";
import { AuthModule } from "./auth/auth.module";
import { SubscriptionModule } from "./subscription/subscription.module";
import { PatientsModule } from "./patients/patients.module";
import { PrescriptionsModule } from "./prescriptions/prescriptions.module";
import { FormularyModule } from "./formulary/formulary.module";
import { PaymentModule } from "./payment/payment.module";
import { HealthController } from "./health/health.controller";
import { OpenApiController } from "./openapi/openapi.controller";
import { AllExceptionsFilter } from "./common/all-exceptions.filter";

@Module({
  imports: [
    ConfigModule,
    // Structured request logging with PII/health redaction (ADR-10). Bearer
    // tokens and cookies are censored so credentials never reach the logs.
    LoggerModule.forRootAsync({
      inject: [ENV],
      useFactory: (env: Env) => ({
        pinoHttp: {
          level: env.NODE_ENV === "production" ? "info" : "debug",
          redact: {
            paths: [
              "req.headers.authorization",
              "req.headers.cookie",
              'res.headers["set-cookie"]',
            ],
            censor: "[redacted]",
          },
          transport:
            env.NODE_ENV === "production"
              ? undefined
              : { target: "pino-pretty", options: { singleLine: true } },
        },
      }),
    }),
    DbModule,
    MailModule,
    AuditModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    AuthModule,
    SubscriptionModule,
    PatientsModule,
    PrescriptionsModule,
    FormularyModule,
    PaymentModule,
  ],
  controllers: [HealthController, OpenApiController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
