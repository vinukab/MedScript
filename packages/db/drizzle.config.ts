import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";
import { resolve } from "node:path";

// DATABASE_URL is defined once in the API's env file (single source of truth);
// load it here so migrations use the same connection.
config({ path: resolve(__dirname, "../../apps/api/.env") });

// Prefer a direct (non-pooled) URL for migrations if provided — DDL over Neon's
// pooler can misbehave. Falls back to the normal DATABASE_URL.
const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL ?? "";

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
});
