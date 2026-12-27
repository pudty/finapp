import { supabase } from "@/lib/supabase";
import { redirect } from "next/navigation";
import GlossaryList from "./glossary-list";

export const revalidate = 3600;

export const metadata = {
  title: "Business & Finance Terms",
  description: "Finance terms as they are used at the desk and on Bloomberg and TV, with examples and math.",
};

type Category = {
  id: string | number;
  parent_id: string | number | null;
  name: string;
  slug: string;
  sort_order: number;
};

export default async function GlossaryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category: requestedCategory } = await searchParams;

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id, parent_id, name, slug, sort_order")
    .eq("taxonomy", "glossary")
    .order("sort_order", { ascending: true });

  if (categoriesError) {
    return (
      <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-6 lg:px-10 xl:px-12">
        Could not load categories: {categoriesError.message}
      </main>
    );
  }

  const categoryRows = categories ?? [];
  const rootCategory = categoryRows.find((category) => category.parent_id === null);
  if (!rootCategory) {
    return (
      <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-6 lg:px-10 xl:px-12">
        <p>No categories available.</p>
      </main>
    );
  }

  const selectedCategory =
    typeof requestedCategory === "string"
      ? categoryRows.find((category) => category.slug === requestedCategory)
      : undefined;

  if (!selectedCategory) {
    redirect(`/glossary?category=${encodeURIComponent(rootCategory.slug)}`);
  }

  return (
    <main className="min-h-[calc(100dvh-6rem)] w-full px-4 pb-32 pt-6 sm:px-6 md:min-h-screen md:px-8 md:pb-6 lg:px-10 xl:px-12">
      <GlossaryList
        categories={categoryRows as Category[]}
        selectedCategory={selectedCategory as Category}
      />
    </main>
  );
}
