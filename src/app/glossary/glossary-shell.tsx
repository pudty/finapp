"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  GlossarySearchContext,
  type GlossaryTerm,
} from "./glossary-search-context";

export default function GlossaryShell({
  children,
  terms,
  termsError,
}: {
  children: ReactNode;
  terms: GlossaryTerm[];
  termsError: string | null;
}) {
  const [query, setQuery] = useState("");
  const matchingTerms = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [];

    return terms.filter(
      (term) =>
        term.name.toLowerCase().includes(normalizedQuery) ||
        term.short_definition.toLowerCase().includes(normalizedQuery),
    );
  }, [query, terms]);

  return (
    <GlossarySearchContext.Provider value={{ query, terms, termsError }}>
      <div className="min-w-0">
        <aside
          aria-label="Glossary search"
          className="sticky top-0 z-30 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 md:px-8"
        >
          <div className="w-full">
            <h1 className="mb-3 text-3xl font-bold text-slate-950">
              Business &amp; Finance Terms
            </h1>
            <label htmlFor="glossary-search" className="sr-only">
              Search terms
            </label>
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search glossary"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />

            {termsError ? (
              <p role="alert" className="mt-3 text-sm text-red-700">
                Could not load search terms: {termsError}
              </p>
            ) : query.trim() ? (
              <ul
                aria-label="Matching glossary terms"
                className="mt-3 max-h-[55dvh] space-y-1 overflow-y-auto"
              >
                {matchingTerms.length > 0 ? (
                  matchingTerms.map((term) => (
                    <li key={term.slug}>
                      <Link
                        href={`/glossary/${term.slug}`}
                        onClick={() => setQuery("")}
                        className="block rounded-lg px-3 py-2 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <span className="block text-sm font-semibold text-slate-900">
                          {term.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                          {term.short_definition}
                        </span>
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-2 text-sm text-slate-500">No matching terms.</li>
                )}
              </ul>
            ) : null}
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </GlossarySearchContext.Provider>
  );
}
