import { Global, Module } from "@nestjs/common";
import { createDb } from "@medscript/db";
import { ENV, type Env } from "../config/env";

/** DI token for the Drizzle database client. */
export const DB = Symbol("DB");

/** Provides one shared Drizzle client, built from the validated DATABASE_URL (ADR-17). */
@Global()
@Module({
  providers: [
    {
      provide: DB,
      useFactory: (env: Env) => createDb(env.DATABASE_URL, env.DB_POOL_MAX),
      inject: [ENV],
    },
  ],
  exports: [DB],
})
export class DbModule {}
