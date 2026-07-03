import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";
import { resolve } from "node:path";

// Reuse the API's env file so migrations share one DATABASE_URL.
config({ path: resolve(__dirname, "../../apps/api/.env") });

// Prefer a direct (non-pooled) URL for migrations — DDL over Neon's pooler can misbehave.
const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL ?? "";

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
});
