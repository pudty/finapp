"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SearchTerm = {
  slug: string;
  name: string;
  short_definition: string;
};

export default function HomeSearch({
  terms,
  termsError,
}: {
  terms: SearchTerm[];
  termsError?: string;
}) {
  const [query, setQuery] = useState("");
  const searchTerm = query.trim();

  const matches = useMemo(() => {
    const normalizedQuery = searchTerm.toLowerCase();

    if (!normalizedQuery) return [];

    return terms
      .map((term) => {
        const name = term.name.toLowerCase();
        const definition = term.short_definition.toLowerCase();
        const score = name === normalizedQuery ? 0
          : name.startsWith(normalizedQuery) ? 1
            : name.includes(normalizedQuery) ? 2
              : definition.includes(normalizedQuery) ? 3
                : -1;

        return { term, score };
      })
      .filter(({ score }) => score >= 0)
      .sort((a, b) => a.score - b.score || a.term.name.localeCompare(b.term.name))
      .slice(0, 5)
      .map(({ term }) => term);
  }, [terms, searchTerm]);

  return (
    <div className="relative mx-auto mt-8 w-full">
      <label className="relative block">
        <span className="sr-only">Search finance terms or company tickers</span>
        <svg
          aria-hidden="true"
          className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-slate-400"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a term or company ticker"
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-14 pr-5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:text-lg"
        />
      </label>

      {searchTerm && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-left shadow-xl shadow-slate-900/10">
          {matches.length > 0 ? (
            <>
              <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Glossary matches
              </p>
              <ul>
                {matches.map((term) => (
                  <li key={term.slug}>
                    <Link
                      href={`/glossary/${term.slug}`}
                      className="block rounded-xl px-3 py-2.5 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                    >
                      <span className="block font-semibold text-slate-900">
                        {term.name}
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-sm text-slate-500">
                        {term.short_definition}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="px-3 py-2 text-sm text-slate-500">
              No matching glossary terms.
            </p>
          )}

          <Link
            href={`/terminal?search=${encodeURIComponent(searchTerm)}`}
            className="mt-1 flex items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-3 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
          >
            <svg
              aria-hidden="true"
              className="size-5 shrink-0 text-slate-500"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="m4 17 6-6-6-6" />
              <path d="M12 19h8" />
            </svg>
            <span className="min-w-0">
              <span className="block truncate font-semibold text-slate-900">
                Search Terminal for “{searchTerm}”
              </span>
              <span className="mt-0.5 block text-sm text-slate-500">
                Company, ticker, or market-data lookup
              </span>
            </span>
          </Link>

          {termsError && (
            <p role="alert" className="px-3 pb-2 pt-1 text-sm text-red-700">
              Glossary suggestions could not be loaded: {termsError}
            </p>
          )}
        </div>
      )}

      {termsError && !searchTerm && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          Glossary suggestions could not be loaded: {termsError}
        </p>
      )}
    </div>
  );
}
