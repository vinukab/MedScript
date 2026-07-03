import { z } from "zod";

export const interactionSeverity = z.enum(["minor", "moderate", "major"]);
export type InteractionSeverity = z.infer<typeof interactionSeverity>;

export const formularySearchQuery = z.object({
  q: z.string().min(1).max(120),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type FormularySearchQuery = z.infer<typeof formularySearchQuery>;

/** Compact row for autocomplete. */
export const formularyDrugSummary = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  genericName: z.string(),
  drugClass: z.string().nullable(),
  strengths: z.array(z.string()),
});
export type FormularyDrugSummary = z.infer<typeof formularyDrugSummary>;

/** Full monograph. */
export const formularyDrugDetail = formularyDrugSummary.extend({
  atcCode: z.string().nullable(),
  forms: z.array(z.string()),
  ingredients: z.array(z.string()),
  indications: z.string().nullable(),
  cautions: z.string().nullable(),
  contraindications: z.string().nullable(),
  source: z.string(),
  version: z.string(),
});
export type FormularyDrugDetail = z.infer<typeof formularyDrugDetail>;

export const formularySearchResponse = z.object({
  items: z.array(formularyDrugSummary),
});
export type FormularySearchResponse = z.infer<typeof formularySearchResponse>;
