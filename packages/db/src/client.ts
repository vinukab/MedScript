import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Build a typed Drizzle client. postgres.js connects lazily (on first query),
 * so constructing this does not require the DB to be reachable yet.
 */
export function createDb(connectionString: string) {
  const sql = postgres(connectionString, { max: 10 });
  return drizzle(sql, { schema });
}

export type Database = ReturnType<typeof createDb>;
