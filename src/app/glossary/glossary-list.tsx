"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useGlossarySearch, type GlossaryTerm } from "./glossary-search-context";

type CategoryId = string | number;

type Category = {
  id: CategoryId;
  parent_id: CategoryId | null;
  name: string;
  slug: string;
  sort_order: number;
};

function CategoryTree({
  parentId,
  level,
  childrenByParent,
  selectedSlug,
  onSelect,
}: {
  parentId: CategoryId;
  level: number;
  childrenByParent: Map<CategoryId | null, Category[]>;
  selectedSlug: string;
  onSelect?: () => void;
}) {
  const children = childrenByParent.get(parentId) ?? [];
  if (children.length === 0) return null;

  return (
    <ul className={level === 0 ? "grid grid-cols-1 gap-2" : "mt-2 space-y-2 border-l border-slate-200 pl-3"}>
      {children.map((category) => {
        const selected = category.slug === selectedSlug;

        return (
          <li key={category.id} className="min-w-0">
            <Link
              href={`/glossary?category=${encodeURIComponent(category.slug)}`}
              onClick={(event) => {
                const selector = event.currentTarget.closest("details");
                if (selector) selector.open = false;
                onSelect?.();
              }}
              aria-current={selected ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                level === 0
                  ? selected
                    ? "border-blue-200 bg-blue-50 text-blue-950"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  : selected
                    ? "border-transparent bg-blue-50 text-blue-950"
                    : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              <span className="truncate">{category.name}</span>
            </Link>
            <CategoryTree
              parentId={category.id}
              level={level + 1}
              childrenByParent={childrenByParent}
              selectedSlug={selectedSlug}
              onSelect={onSelect}
            />
          </li>
        );
      })}
    </ul>
  );
}

function CategoryColumns({
  parentId,
  childrenByParent,
  selectedSlug,
  onSelect,
}: {
  parentId: CategoryId;
  childrenByParent: Map<CategoryId | null, Category[]>;
  selectedSlug: string;
  onSelect: () => void;
}) {
  const sections = childrenByParent.get(parentId) ?? [];
  if (sections.length === 0) return null;

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-x-6 gap-y-4">
      {sections.map((category) => (
        <section key={category.id} className="min-w-0">
          <Link
            href={`/glossary?category=${encodeURIComponent(category.slug)}`}
            onClick={onSelect}
            aria-current={category.slug === selectedSlug ? "page" : undefined}
            className={`block rounded-lg px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              category.slug === selectedSlug
                ? "bg-blue-50 text-blue-950"
                : "bg-slate-50 text-slate-800 hover:bg-slate-100"
            }`}
          >
            {category.name}
          </Link>
          <CategoryTree
            parentId={category.id}
            level={1}
            childrenByParent={childrenByParent}
            selectedSlug={selectedSlug}
            onSelect={onSelect}
          />
        </section>
      ))}
    </div>
  );
}

export default function GlossaryList({
  categories,
  selectedCategory,
}: {
  categories: Category[];
  selectedCategory: Category;
}) {
  const { query, terms, termsError } = useGlossarySearch();
  const [hoveredRootId, setHoveredRootId] = useState<CategoryId | null>(null);

  const { childrenByParent, categoryById } = useMemo(() => {
    const children = new Map<CategoryId | null, Category[]>();
    const byId = new Map<CategoryId, Category>();

    for (const category of categories) {
      const siblings = children.get(category.parent_id) ?? [];
      siblings.push(category);
      children.set(category.parent_id, siblings);
      byId.set(category.id, category);
    }

    for (const siblings of children.values()) {
      siblings.sort((a, b) => a.sort_order - b.sort_order);
    }

    return { childrenByParent: children, categoryById: byId };
  }, [categories]);

  const rootCategories = childrenByParent.get(null) ?? [];
  let activeRoot = selectedCategory;
  while (activeRoot.parent_id !== null) {
    const parent = categoryById.get(activeRoot.parent_id);
    if (!parent) break;
    activeRoot = parent;
  }

  const categoryIds = useMemo(() => {
    const ids = new Set<CategoryId>([selectedCategory.id]);
    const pending = [selectedCategory.id];

    while (pending.length > 0) {
      const parentId = pending.pop()!;
      for (const child of childrenByParent.get(parentId) ?? []) {
        if (!ids.has(child.id)) {
          ids.add(child.id);
          pending.push(child.id);
        }
      }
    }

    return ids;
  }, [childrenByParent, selectedCategory.id]);

  const categoryTerms = useMemo(() => {
    const uniqueTerms = new Map<string, GlossaryTerm>();

    for (const term of terms) {
      if (term.term_categories?.some((link) => categoryIds.has(link.category_id))) {
        uniqueTerms.set(term.slug, term);
      }
    }

    return Array.from(uniqueTerms.values());
  }, [categoryIds, terms]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoryTerms.filter((term) => {
      const matchesText =
        !q ||
        term.name.toLowerCase().includes(q) ||
        term.short_definition.toLowerCase().includes(q);
      return matchesText;
    });
  }, [categoryTerms, query]);

  const hoveredRoot = rootCategories.find((category) => category.id === hoveredRootId);

  return (
    <div>
      <div
        className="relative mb-6 hidden md:block"
        onMouseLeave={() => setHoveredRootId(null)}
      >
        <nav aria-label="Glossary sections" className="flex flex-wrap gap-2">
          {rootCategories.map((category) => {
            const selected = activeRoot.slug === category.slug;
            return (
              <Link
                key={category.id}
                href={`/glossary?category=${encodeURIComponent(category.slug)}`}
                aria-current={selected ? "page" : undefined}
                onMouseEnter={() => setHoveredRootId(category.id)}
                onFocus={() => setHoveredRootId(category.id)}
                onClick={() => setHoveredRootId(null)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  selected
                    ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50"
                }`}
              >
                <span>{category.name}</span>
                <svg
                  aria-hidden="true"
                  className={`size-4 shrink-0 transition-transform ${
                    hoveredRootId === category.id ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Link>
            );
          })}
        </nav>
        {hoveredRoot && (
          <div className="absolute left-0 right-0 top-full z-50 pt-2">
            <div className="max-h-[65dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
              <CategoryColumns
                parentId={hoveredRoot.id}
                childrenByParent={childrenByParent}
                selectedSlug={selectedCategory.slug}
                onSelect={() => setHoveredRootId(null)}
              />
            </div>
          </div>
        )}
      </div>

      <nav aria-label="Glossary sections" className="mb-6 space-y-2 md:hidden">
        {rootCategories.map((category) => {
          const selected = activeRoot.slug === category.slug;
          return (
            <details key={category.id} className="group">
              <summary
                className={`flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden ${
                  selected
                    ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50"
                }`}
              >
                <span>{category.name}</span>
                <svg
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3">
                <Link
                  href={`/glossary?category=${encodeURIComponent(category.slug)}`}
                  onClick={(event) => {
                    const selector = event.currentTarget.closest("details");
                    if (selector) selector.open = false;
                  }}
                  aria-current={selected ? "page" : undefined}
                  className={`mb-2 block rounded-xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? "bg-blue-50 text-blue-950"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  All {category.name}
                </Link>
                <CategoryTree
                  parentId={category.id}
                  level={0}
                  childrenByParent={childrenByParent}
                  selectedSlug={selectedCategory.slug}
                />
              </div>
            </details>
          );
        })}
      </nav>

      <div>
        <section aria-labelledby="terms-heading" className="min-w-0">
          <h2 id="terms-heading" className="mb-4 text-2xl font-bold text-slate-950">
            {selectedCategory.name}
          </h2>

          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "term" : "terms"}
          </p>

          {termsError ? (
            <p
              role="alert"
              className="rounded-2xl border border-dashed border-red-200 px-5 py-10 text-center text-red-700"
            >
              Could not load terms: {termsError}
            </p>
          ) : categoryTerms.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center text-slate-500">
              No terms yet
            </p>
          ) : filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center text-slate-500">
              No terms match your search. Try another term.
            </p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((term) => (
                <li
                  key={term.slug}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md"
                >
                  <Link
                    href={`/glossary/${term.slug}`}
                    className="text-lg font-bold text-slate-950 hover:text-blue-700 hover:underline"
                  >
                    {term.name}
                  </Link>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {term.short_definition}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
