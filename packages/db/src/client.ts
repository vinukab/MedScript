import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Typed Drizzle client; postgres.js connects lazily on first query. */
export function createDb(connectionString: string, poolMax = 10) {
  const sql = postgres(connectionString, { max: poolMax });
  return drizzle(sql, { schema });
}

export type Database = ReturnType<typeof createDb>;
