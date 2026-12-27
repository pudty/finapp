import Link from "next/link";

export const metadata = {
  title: "Terminal",
  description: "The finance terminal workspace.",
};

export default async function TerminalPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string | string[] }>;
}) {
  const { search } = await searchParams;
  const query = typeof search === "string" ? search.trim() : "";

  return (
    <main className="flex min-h-[calc(100dvh-6rem)] w-full items-center justify-center bg-white px-4 py-8 pb-32 sm:px-6 md:min-h-screen md:px-8 md:py-12 md:pb-12 lg:px-10 xl:px-12">
      <section className="w-full rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:rounded-[2rem] sm:p-10 lg:p-14">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Back to home
        </Link>
        <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Terminal
        </h1>
        {query ? (
          <>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Search requested for <strong className="font-semibold text-slate-950">{query}</strong>.
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Company and ticker results will be available when the market-data provider is connected.
            </p>
          </>
        ) : (
          <p className="mt-4 text-lg leading-8 text-slate-600">
            The terminal workspace is not available yet.
          </p>
        )}
      </section>
    </main>
  );
}
