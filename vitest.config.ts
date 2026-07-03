import { defineConfig } from "vitest/config";

// Unit tests for pure logic (safety engine, subscription access). No DB or HTTP —
// those paths are covered by the manual smoke scripts. Keeps `pnpm test` fast.
export default defineConfig({
  test: {
    environment: "node",
    include: [
      "packages/**/src/**/*.{test,spec}.ts",
      "apps/**/src/**/*.{test,spec}.ts",
    ],
  },
});
