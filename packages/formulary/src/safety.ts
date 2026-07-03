import type { DrugInteraction, InteractionSeverity } from "./provider";

// Pure, unit-testable safety engine (ADR-12). It makes no DB or network calls —
// the caller resolves ingredients/interactions/allergies and passes them in, so
// the rules can be tested in isolation. Warnings are advisory, never a hard block;
// the prescribe flow decides what to do with them.

export type SafetyCategory = "allergy" | "interaction" | "duplicate" | "advisory";

export interface SafetyWarning {
  category: SafetyCategory;
  severity: InteractionSeverity;
  message: string;
  detail: string | null;
}

export interface SafetyItem {
  /** Display name (formulary name or the free-text drug). */
  name: string;
  /** Active ingredients, lower-case. Empty for unmatched free-text drugs. */
  ingredients: string[];
  /** Whether the item is linked to the formulary (i.e. checkable). */
  matched: boolean;
}

export interface SafetyInput {
  items: SafetyItem[];
  /** Recorded allergy substances, lower-case. */
  allergies: string[];
  /** True if allergies were actually reviewed (has entries, or flagged NKDA). */
  allergiesReviewed: boolean;
  /** Known interactions among the items' ingredients (from the provider). */
  interactions: DrugInteraction[];
}

const SEVERITY_RANK: Record<InteractionSeverity, number> = {
  major: 3,
  moderate: 2,
  minor: 1,
};

const norm = (s: string): string => s.toLowerCase().trim();

/** A recorded allergy matches a drug if either name contains the other. Coarse
 *  by design — better to over-warn than miss (e.g. "penicillin" vs "amoxicillin"
 *  still needs curated links; exact/substring covers the common cases). */
function allergyMatches(term: string, allergy: string): boolean {
  if (!term || !allergy) return false;
  return term === allergy || term.includes(allergy) || allergy.includes(term);
}

const pairKey = (a: string, b: string): string => (a <= b ? `${a}|${b}` : `${b}|${a}`);

export function evaluateSafety(input: SafetyInput): SafetyWarning[] {
  const warnings: SafetyWarning[] = [];
  const allergies = input.allergies.map(norm).filter(Boolean);

  // 1. Drug–allergy — at most one warning per item.
  for (const item of input.items) {
    const terms = [norm(item.name), ...item.ingredients.map(norm)];
    const hit = allergies.find((a) => terms.some((t) => allergyMatches(t, a)));
    if (hit) {
      warnings.push({
        category: "allergy",
        severity: "major",
        message: `${item.name} may conflict with a recorded allergy (${hit}).`,
        detail: "Patient has a recorded allergy matching this drug.",
      });
    }
  }

  // 2. Drug–drug interactions — pairwise across items, de-duplicated per item pair.
  const known = new Map<string, DrugInteraction>();
  for (const it of input.interactions) {
    known.set(pairKey(norm(it.ingredientA), norm(it.ingredientB)), it);
  }
  for (let i = 0; i < input.items.length; i++) {
    for (let j = i + 1; j < input.items.length; j++) {
      const a = input.items[i];
      const b = input.items[j];
      if (!a || !b) continue;
      let matched: DrugInteraction | undefined;
      for (const x of a.ingredients) {
        for (const y of b.ingredients) {
          const nx = norm(x);
          const ny = norm(y);
          if (nx === ny) continue;
          const found = known.get(pairKey(nx, ny));
          if (found) matched = found;
        }
      }
      if (matched) {
        warnings.push({
          category: "interaction",
          severity: matched.severity,
          message: `Interaction: ${a.name} + ${b.name}.`,
          detail: matched.advice ?? matched.mechanism ?? null,
        });
      }
    }
  }

  // 3. Duplicate therapy — an ingredient appearing in two or more separate items
  //    (counts per item, so it catches the same drug on two lines too, but not an
  //    ingredient listed twice within one combination product).
  const ingredientToItems = new Map<string, string[]>();
  for (const item of input.items) {
    for (const ing of new Set(item.ingredients.map(norm))) {
      const names = ingredientToItems.get(ing) ?? [];
      names.push(item.name);
      ingredientToItems.set(ing, names);
    }
  }
  for (const [ing, names] of ingredientToItems) {
    if (names.length >= 2) {
      warnings.push({
        category: "duplicate",
        severity: "moderate",
        message: `Duplicate therapy: ${names.join(" and ")} both contain ${ing}.`,
        detail: "Same active ingredient prescribed more than once.",
      });
    }
  }

  // 4. Advisory — allergy status never reviewed (the gap the doctor should fill).
  if (!input.allergiesReviewed) {
    warnings.push({
      category: "advisory",
      severity: "minor",
      message: "No allergy information on record for this patient.",
      detail: "Confirm the patient's allergy status before issuing.",
    });
  }

  // 5. Advisory — unmatched free-text drugs can't be safety-checked (ADR-12).
  for (const item of input.items) {
    if (!item.matched) {
      warnings.push({
        category: "advisory",
        severity: "minor",
        message: `${item.name} is free-text and not linked to the formulary.`,
        detail: "Interaction and duplicate checks can't be run for this drug.",
      });
    }
  }

  // Most severe first.
  return warnings.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);
}

/** Warnings serious enough to require an explicit override before issuing. */
export function hasBlockingWarnings(warnings: SafetyWarning[]): boolean {
  return warnings.some((w) => w.severity === "major" || w.severity === "moderate");
}
