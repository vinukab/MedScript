import { Global, Module } from "@nestjs/common";
import { ENV, parseEnv } from "./env";

/** Provides the validated env object app-wide (ADR-14). */
@Global()
@Module({
  providers: [{ provide: ENV, useFactory: () => parseEnv() }],
  exports: [ENV],
})
export class ConfigModule {}
