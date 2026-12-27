"use client";

import { createContext, useContext } from "react";

export type CategoryId = string | number;

export type GlossaryTerm = {
  slug: string;
  name: string;
  short_definition: string;
  term_categories: { category_id: CategoryId }[] | null;
};

type GlossarySearchContextValue = {
  query: string;
  terms: GlossaryTerm[];
  termsError: string | null;
};

export const GlossarySearchContext = createContext<GlossarySearchContextValue | null>(null);

export function useGlossarySearch() {
  const context = useContext(GlossarySearchContext);
  if (!context) {
    throw new Error("useGlossarySearch must be used within GlossaryShell");
  }
  return context;
}
