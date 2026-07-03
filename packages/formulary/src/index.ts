// @medscript/formulary — the pluggable drug-reference seam (ADR-11).
// Holds the provider interface, domain types, and the curated seed data.
// Concrete providers (DB-backed local now, licensed BNF/NICE later) live in the app.
export * from "./provider";
export * from "./seed-data";
export * from "./safety";
