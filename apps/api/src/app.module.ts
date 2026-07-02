import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { ConfigModule } from "./config/config.module";
import { DbModule } from "./db/db.module";
import { HealthController } from "./health/health.controller";

@Module({
  imports: [
    ConfigModule,
    DbModule,
    // Global rate limiting (ADR-6/security core): 100 requests / minute / IP.
    // Auth routes will get tighter per-route limits in Part 2.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
