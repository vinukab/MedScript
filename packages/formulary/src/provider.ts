// The swappable seam (ADR-11). The app depends on this interface, not on a
// concrete source, so a licensed BNF/NICE adapter can replace the local provider
// later without touching the safety engine or the endpoints.

export type InteractionSeverity = "minor" | "moderate" | "major";

export interface FormularyDrugSummary {
  id: number;
  name: string;
  genericName: string;
  drugClass: string | null;
  strengths: string[];
}

export interface FormularyDrugDetail extends FormularyDrugSummary {
  atcCode: string | null;
  forms: string[];
  ingredients: string[];
  indications: string | null;
  cautions: string | null;
  contraindications: string | null;
  source: string;
  version: string;
}

export interface DrugInteraction {
  ingredientA: string;
  ingredientB: string;
  severity: InteractionSeverity;
  mechanism: string | null;
  advice: string | null;
}

export interface FormularyProvider {
  /** Autocomplete search over name / generic name. */
  search(query: string, limit: number): Promise<FormularyDrugSummary[]>;
  /** Full monograph for one drug, or null if unknown. */
  getById(id: number): Promise<FormularyDrugDetail | null>;
  /** Active ingredients per drug id — the basis for cross-brand safety checks (P3b). */
  getIngredients(drugIds: number[]): Promise<Map<number, string[]>>;
  /** Known interactions among the given ingredients (P3b). */
  findInteractions(ingredients: string[]): Promise<DrugInteraction[]>;
}
