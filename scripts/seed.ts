import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

console.log("Seed script starting...");

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
}

const supabase = createClient(url, serviceKey);

type RecordId = string | number;

type Term = {
  slug: string;
  name: string;
  short_definition: string;
  desk_usage?: string;
  media_usage?: string;
  worked_example?: string;
  formula_latex?: string;
  difficulty: number;
  categories: string[];
};

async function categoryIdMap(): Promise<Map<string, RecordId>> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug")
    .eq("taxonomy", "glossary");
  if (error) throw error;

  return new Map((data ?? []).map((category) => [category.slug as string, category.id as RecordId]));
}

async function main() {
  const data = JSON.parse(readFileSync("data/terms.json", "utf8")) as { terms: Term[] };
  const categoryIds = await categoryIdMap();
  const categoryIdsByTerm = new Map<string, RecordId[]>();

  for (const term of data.terms) {
    const ids = term.categories.map((slug) => {
      const id = categoryIds.get(slug);
      if (id === undefined) {
        throw new Error(`Unknown category "${slug}" on term "${term.slug}"`);
      }
      return id;
    });
    categoryIdsByTerm.set(term.slug, [...new Set(ids)]);
  }

  const termRows = data.terms.map(({ categories, ...term }) => {
    void categories;
    return { ...term, updated_at: new Date().toISOString() };
  });
  const { data: savedTerms, error: termsError } = await supabase
    .from("terms")
    .upsert(termRows, { onConflict: "slug" })
    .select("id, slug");
  if (termsError) throw termsError;

  const termIds = new Map(
    (savedTerms ?? []).map((term) => [term.slug as string, term.id as RecordId]),
  );

  for (const term of data.terms) {
    const termId = termIds.get(term.slug);
    if (termId === undefined) {
      throw new Error(`Could not resolve saved term "${term.slug}"`);
    }

    const { error: deleteError } = await supabase
      .from("term_categories")
      .delete()
      .eq("term_id", termId);
    if (deleteError) throw deleteError;

    const categoryIds = categoryIdsByTerm.get(term.slug);
    if (!categoryIds) {
      throw new Error(`Could not resolve category links for term "${term.slug}"`);
    }

    const links = categoryIds.map((categoryId) => ({
      term_id: termId,
      category_id: categoryId,
    }));
    if (links.length > 0) {
      const { error: insertError } = await supabase.from("term_categories").insert(links);
      if (insertError) throw insertError;
    }
  }

  console.log(`Seeded ${data.terms.length} terms and synchronized category links.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
