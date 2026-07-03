import { describe, it, expect } from "vitest";
import { evaluateSafety, hasBlockingWarnings, type SafetyInput } from "./safety";
import type { DrugInteraction } from "./provider";

const base: SafetyInput = {
  items: [],
  allergies: [],
  allergiesReviewed: true,
  interactions: [],
};
const item = (name: string, ingredients: string[], matched = true) => ({
  name,
  ingredients,
  matched,
});
const warfarinIbuprofen: DrugInteraction = {
  ingredientA: "ibuprofen",
  ingredientB: "warfarin",
  severity: "major",
  mechanism: "bleeding risk",
  advice: "avoid",
};

describe("evaluateSafety — drug/allergy", () => {
  it("warns when a drug matches a recorded allergy", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Amoxicillin", ["amoxicillin"])],
      allergies: ["amoxicillin"],
    });
    const allergy = w.filter((x) => x.category === "allergy");
    expect(allergy).toHaveLength(1);
    expect(allergy[0]?.severity).toBe("major");
  });

  it("matches allergy against the drug name too, case-insensitively", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Ibuprofen", [])], // unmatched but name still checked
      allergies: ["IBUPROFEN"],
    });
    expect(w.some((x) => x.category === "allergy")).toBe(true);
  });

  it("does not warn when there is no matching allergy", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Amlodipine", ["amlodipine"])],
      allergies: ["penicillin"],
    });
    expect(w.some((x) => x.category === "allergy")).toBe(false);
  });
});

describe("evaluateSafety — interactions", () => {
  it("warns on a known interacting pair with its severity", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Warfarin", ["warfarin"]), item("Ibuprofen", ["ibuprofen"])],
      interactions: [warfarinIbuprofen],
    });
    const inter = w.filter((x) => x.category === "interaction");
    expect(inter).toHaveLength(1);
    expect(inter[0]?.severity).toBe("major");
    expect(inter[0]?.detail).toBe("avoid");
  });

  it("does not double-count when order is reversed", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Ibuprofen", ["ibuprofen"]), item("Warfarin", ["warfarin"])],
      interactions: [warfarinIbuprofen],
    });
    expect(w.filter((x) => x.category === "interaction")).toHaveLength(1);
  });

  it("no interaction warning when the pair is unknown", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Amlodipine", ["amlodipine"]), item("Metformin", ["metformin"])],
      interactions: [warfarinIbuprofen],
    });
    expect(w.some((x) => x.category === "interaction")).toBe(false);
  });
});

describe("evaluateSafety — duplicate therapy", () => {
  it("flags the same ingredient across two lines (same brand twice)", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Amlodipine", ["amlodipine"]), item("Amlodipine", ["amlodipine"])],
    });
    expect(w.filter((x) => x.category === "duplicate")).toHaveLength(1);
  });

  it("does not flag a single combination product with two ingredients", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Co-amoxiclav", ["amoxicillin", "clavulanic acid"])],
    });
    expect(w.some((x) => x.category === "duplicate")).toBe(false);
  });
});

describe("evaluateSafety — advisories", () => {
  it("advises when allergies were never reviewed", () => {
    const w = evaluateSafety({
      ...base,
      allergiesReviewed: false,
      items: [item("Amlodipine", ["amlodipine"])],
    });
    expect(w.some((x) => x.category === "advisory" && x.message.includes("No allergy"))).toBe(true);
  });

  it("advises for unmatched free-text drugs", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("HerbalThing", [], false)],
    });
    expect(w.some((x) => x.category === "advisory" && x.message.includes("free-text"))).toBe(true);
  });

  it("no advisory when reviewed and all items matched", () => {
    const w = evaluateSafety({
      ...base,
      items: [item("Amlodipine", ["amlodipine"])],
    });
    expect(w).toHaveLength(0);
  });
});

describe("hasBlockingWarnings", () => {
  it("blocks on major/moderate, not on minor advisories", () => {
    expect(hasBlockingWarnings([{ category: "allergy", severity: "major", message: "", detail: null }])).toBe(true);
    expect(hasBlockingWarnings([{ category: "duplicate", severity: "moderate", message: "", detail: null }])).toBe(true);
    expect(hasBlockingWarnings([{ category: "advisory", severity: "minor", message: "", detail: null }])).toBe(false);
    expect(hasBlockingWarnings([])).toBe(false);
  });

  it("sorts most-severe first", () => {
    const w = evaluateSafety({
      ...base,
      allergiesReviewed: false, // minor advisory
      items: [item("Amoxicillin", ["amoxicillin"])], // major allergy
      allergies: ["amoxicillin"],
    });
    expect(w[0]?.severity).toBe("major");
  });
});
