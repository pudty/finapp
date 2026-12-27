import Link from "next/link";
import { supabase } from "@/lib/supabase";
import HomeSearch from "./home-search";

export const revalidate = 3600;

export default async function Home() {
  const { data: terms, error } = await supabase
    .from("terms")
    .select("slug, name, short_definition")
    .order("name");

  return (
    <main className="flex min-h-[calc(100dvh-6rem)] w-full items-center justify-center bg-white px-4 py-8 pb-32 sm:px-6 sm:py-10 md:min-h-screen md:px-8 md:py-12 md:pb-12 lg:px-10 xl:px-12">
      <section className="w-full rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:rounded-[2rem] sm:p-10 lg:p-14 xl:p-16">
        <h1 className="mx-auto max-w-2xl text-center text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
          Learn the language of finance
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8 text-slate-600 sm:text-xl">
          Terms as they are used at the desk and on Bloomberg and TV, with examples and the math behind each one.
        </p>
        <HomeSearch terms={terms ?? []} termsError={error?.message} />
        <div className="mt-10 flex justify-center">
          <div className="inline-flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10">
            <Link
              href="/glossary"
              className="inline-flex min-h-16 min-w-28 items-center justify-center bg-slate-950 px-5 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-blue-300 sm:min-w-40 sm:px-10"
            >
              Glossary
            </Link>
            <span aria-hidden="true" className="w-px bg-slate-200" />
            <Link
              href="/terminal"
              className="inline-flex min-h-16 min-w-28 items-center justify-center bg-white px-5 py-4 text-lg font-semibold text-slate-900 transition hover:bg-slate-50 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-blue-600 sm:min-w-40 sm:px-10"
            >
              Terminal
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}