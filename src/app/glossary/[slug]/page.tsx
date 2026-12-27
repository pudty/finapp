
import Link from "next/link";
import { notFound } from "next/navigation";
import katex from "katex";
import "katex/dist/katex.min.css";
import { supabase } from "@/lib/supabase";

export const revalidate = 3600;

type CategoryId = string | number;

type CategoryRow = {
  id: CategoryId;
  parent_id: CategoryId | null;
  name: string;
  slug: string;
  sort_order: number;
};

type TermRow = {
  slug: string;
  name: string;
  short_definition: string;
  desk_usage: string | null;
  media_usage: string | null;
  worked_example: string | null;
  formula_latex: string | null;
  term_categories: {
    category_id: CategoryId;
    categories: { name: string; slug: string } | null;
  }[];
};

function categoryPath(
  categoryId: CategoryId,
  categoriesById: Map<CategoryId, CategoryRow>,
): CategoryRow[] {
  const path: CategoryRow[] = [];
  const visited = new Set<CategoryId>();
  let category = categoriesById.get(categoryId);

  while (category && !visited.has(category.id)) {
    path.unshift(category);
    visited.add(category.id);
    category = category.parent_id === null ? undefined : categoriesById.get(category.parent_id);
  }

  return path;
}

export default async function TermPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const { data: term, error: termError } = await supabase
    .from("terms")
    .select(
      "slug, name, short_definition, desk_usage, media_usage, worked_example, formula_latex, term_categories(category_id, categories(name, slug))"
    )
    .eq("slug", slug)
    .maybeSingle<TermRow>();

  if (termError) {
    return (
      <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-8 lg:px-10 xl:px-12">
        Could not load term: {termError.message}
      </main>
    );
  }

  if (!term) notFound();

  const { data: categoryRows, error: categoryError } = await supabase
    .from("categories")
    .select("id, parent_id, name, slug, sort_order")
    .eq("taxonomy", "glossary")
    .order("sort_order", { ascending: true });

  if (categoryError) {
    return (
      <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-8 lg:px-10 xl:px-12">
        Could not load term categories: {categoryError.message}
      </main>
    );
  }

  const categoriesById = new Map(
    (categoryRows ?? []).map((category) => [category.id as CategoryId, category as CategoryRow]),
  );
  const categoryPaths = [
    ...new Map(
      term.term_categories.map((link) => {
        const path = categoryPath(link.category_id, categoriesById);
        return [path.map((category) => category.slug).join("/"), path] as const;
      }),
    ).values(),
  ].filter((path) => path.length > 0);
  const terminalCategoryPaths = categoryPaths.filter(
    (path) =>
      !categoryPaths.some(
        (otherPath) =>
          otherPath.length > path.length &&
          path.every((category, index) => category.id === otherPath[index].id),
      ),
  );

  const formulaHtml = term.formula_latex
    ? katex.renderToString(term.formula_latex, { displayMode: true, throwOnError: false })
    : null;

  return (
    <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-8 lg:px-10 xl:px-12">
      <nav aria-label="Breadcrumb" className="mb-4">
        {(terminalCategoryPaths.length > 0 ? terminalCategoryPaths : [[]]).map((path) => (
          <ol
            key={path.map((category) => category.slug).join("/") || "glossary"}
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
          >
            <li>
              <Link
                href="/glossary"
                className="text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline"
              >
                Glossary
              </Link>
            </li>
            {path.map((category) => (
              <li key={category.id} className="flex items-center gap-2">
                <span aria-hidden="true" className="text-slate-400">
                  &gt;
                </span>
                <Link
                  href={`/glossary?category=${encodeURIComponent(category.slug)}`}
                  className="text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline"
                >
                  {category.name}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="text-slate-400">
                &gt;
              </span>
              <Link
                href={`/glossary/${term.slug}`}
                aria-current="page"
                className="font-semibold text-slate-950 underline-offset-4 hover:underline"
              >
                {term.name}
              </Link>
            </li>
          </ol>
        ))}
      </nav>
      <h1 className="mt-4 text-3xl font-bold">{term.name}</h1>
      <div className="mt-2 flex flex-wrap gap-2">
        {term.term_categories.map(
          (tc) =>
            tc.categories && (
              <span key={tc.categories.slug} className="rounded border px-2 py-0.5 text-xs">
                {tc.categories.name}
              </span>
            )
        )}
      </div>

      <p className="mt-6 max-w-5xl text-lg leading-8">{term.short_definition}</p>

      {term.slug === "basis-point" && (
        <aside
          aria-labelledby="basis-point-notice"
          className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950"
        >
          <h2 id="basis-point-notice" className="text-base font-bold">
            Important notice: Dow points are not basis points
          </h2>
          <p className="mt-2 max-w-5xl leading-7">
            The Dow Jones Industrial Average is quoted in index points, not basis points. If it
            starts at 39,000 and falls 750 points, it ends at 38,250 (39,000 - 750).
          </p>
          <p className="mt-2 max-w-5xl leading-7">
            That is about a 1.92% decline, or 192 basis points. A 750-basis-point decline would
            mean a 7.5% drop. Index points describe a change in the index level; they are not a
            direct dollar gain or loss for an investor.
          </p>
        </aside>
      )}

      {formulaHtml && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">The math</h2>
          <div dangerouslySetInnerHTML={{ __html: formulaHtml }} />
        </section>
      )}

      {term.worked_example && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">Worked example</h2>
          <p className="max-w-5xl leading-7">{term.worked_example}</p>
        </section>
      )}

      {term.desk_usage && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">At the desk</h2>
          <p className="max-w-5xl leading-7">{term.desk_usage}</p>
        </section>
      )}

      {term.media_usage && (
        <section className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">On Bloomberg and TV</h2>
          <p className="max-w-5xl leading-7">{term.media_usage}</p>
        </section>
      )}
    </main>
  );
}
