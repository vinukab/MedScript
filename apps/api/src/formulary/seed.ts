// Idempotent formulary seed. Loads the curated starter set (@medscript/formulary)
// into the catalog tables. Safe to re-run — drugs upsert by name, interactions by
// their ingredient pair. Run from apps/api with: pnpm run seed:formulary
import "dotenv/config";
import { eq } from "drizzle-orm";
import {
  createDb,
  formularyDrug,
  drugIngredient,
  drugInteraction,
} from "@medscript/db";
import {
  SEED_DRUGS,
  SEED_INTERACTIONS,
  SEED_SOURCE,
  SEED_VERSION,
} from "@medscript/formulary";

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = createDb(url);

  let drugs = 0;
  let ingredients = 0;
  for (const d of SEED_DRUGS) {
    const shared = {
      genericName: d.genericName,
      atcCode: d.atcCode ?? null,
      drugClass: d.drugClass ?? null,
      forms: d.forms,
      strengths: d.strengths,
      indications: d.indications ?? null,
      cautions: d.cautions ?? null,
      contraindications: d.contraindications ?? null,
      source: SEED_SOURCE,
      version: SEED_VERSION,
      updatedAt: new Date(),
    };
    const [row] = await db
      .insert(formularyDrug)
      .values({ name: d.name, ...shared })
      .onConflictDoUpdate({ target: formularyDrug.name, set: shared })
      .returning({ id: formularyDrug.id });
    if (!row) throw new Error(`Failed to upsert drug ${d.name}`);
    drugs++;

    // Reconcile ingredients: clear then re-insert (small sets; keeps it exact).
    await db.delete(drugIngredient).where(eq(drugIngredient.drugId, row.id));
    for (const ing of d.ingredients) {
      await db.insert(drugIngredient).values({ drugId: row.id, ingredient: ing.toLowerCase() });
      ingredients++;
    }
  }

  let interactions = 0;
  for (const it of SEED_INTERACTIONS) {
    // Canonical order (a <= b) so each pair has one row regardless of input order.
    const x = it.a.toLowerCase();
    const y = it.b.toLowerCase();
    const ingredientA = x <= y ? x : y;
    const ingredientB = x <= y ? y : x;
    const set = {
      severity: it.severity,
      mechanism: it.mechanism ?? null,
      advice: it.advice ?? null,
    };
    await db
      .insert(drugInteraction)
      .values({ ingredientA, ingredientB, ...set })
      .onConflictDoUpdate({
        target: [drugInteraction.ingredientA, drugInteraction.ingredientB],
        set,
      });
    interactions++;
  }

  console.log(
    `Seeded ${drugs} drugs, ${ingredients} ingredient links, ${interactions} interactions.`,
  );
  await db.$client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
