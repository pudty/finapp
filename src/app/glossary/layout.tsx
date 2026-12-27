import { supabase } from "@/lib/supabase";
import GlossaryShell from "./glossary-shell";

export const revalidate = 3600;

type SearchTerm = {
  slug: string;
  name: string;
  short_definition: string;
  term_categories: { category_id: string | number }[] | null;
};

export default async function GlossaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: terms, error } = await supabase
    .from("terms")
    .select("slug, name, short_definition, term_categories(category_id)")
    .order("name");

  return (
    <GlossaryShell terms={terms ?? []} termsError={error?.message ?? null}>
      {children}
    </GlossaryShell>
  );
}
