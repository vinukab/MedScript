import { Inject, Injectable } from "@nestjs/common";
import { and, asc, eq, ilike, inArray, or } from "drizzle-orm";
import { formularyDrug, drugIngredient, drugInteraction, type Database } from "@medscript/db";
import type {
  DrugInteraction,
  FormularyDrugDetail,
  FormularyDrugSummary,
  FormularyProvider,
} from "@medscript/formulary";
import { DB } from "../db/db.module";

/**
 * DB-backed FormularyProvider (ADR-11) — the concrete adapter over our curated
 * local catalog. Implements the interface the app depends on, so it can be
 * swapped for a licensed source without changing callers.
 */
@Injectable()
export class LocalFormularyProvider implements FormularyProvider {
  constructor(@Inject(DB) private readonly db: Database) {}

  async search(query: string, limit: number): Promise<FormularyDrugSummary[]> {
    const term = `%${query}%`;
    const rows = await this.db
      .select({
        id: formularyDrug.id,
        name: formularyDrug.name,
        genericName: formularyDrug.genericName,
        drugClass: formularyDrug.drugClass,
        strengths: formularyDrug.strengths,
      })
      .from(formularyDrug)
      .where(or(ilike(formularyDrug.name, term), ilike(formularyDrug.genericName, term)))
      .orderBy(asc(formularyDrug.name))
      .limit(limit);
    return rows.map((r) => ({ ...r, strengths: r.strengths ?? [] }));
  }

  async getById(id: number): Promise<FormularyDrugDetail | null> {
    const [d] = await this.db
      .select()
      .from(formularyDrug)
      .where(eq(formularyDrug.id, id))
      .limit(1);
    if (!d) return null;
    const ings = await this.db
      .select({ ingredient: drugIngredient.ingredient })
      .from(drugIngredient)
      .where(eq(drugIngredient.drugId, id));
    return {
      id: d.id,
      name: d.name,
      genericName: d.genericName,
      drugClass: d.drugClass,
      strengths: d.strengths ?? [],
      atcCode: d.atcCode,
      forms: d.forms ?? [],
      ingredients: ings.map((i) => i.ingredient),
      indications: d.indications,
      cautions: d.cautions,
      contraindications: d.contraindications,
      source: d.source,
      version: d.version,
    };
  }

  async getIngredients(drugIds: number[]): Promise<Map<number, string[]>> {
    const map = new Map<number, string[]>();
    if (drugIds.length === 0) return map;
    const rows = await this.db
      .select()
      .from(drugIngredient)
      .where(inArray(drugIngredient.drugId, drugIds));
    for (const r of rows) {
      const list = map.get(r.drugId) ?? [];
      list.push(r.ingredient);
      map.set(r.drugId, list);
    }
    return map;
  }

  async findInteractions(ingredients: string[]): Promise<DrugInteraction[]> {
    if (ingredients.length < 2) return [];
    const norm = ingredients.map((i) => i.toLowerCase());
    const rows = await this.db
      .select()
      .from(drugInteraction)
      .where(
        and(
          inArray(drugInteraction.ingredientA, norm),
          inArray(drugInteraction.ingredientB, norm),
        ),
      );
    return rows.map((r) => ({
      ingredientA: r.ingredientA,
      ingredientB: r.ingredientB,
      severity: r.severity,
      mechanism: r.mechanism,
      advice: r.advice,
    }));
  }
}
