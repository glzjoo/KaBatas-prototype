import type { Metadata } from "next";
import { Suspense } from "react";
import { assess } from "../_lib/assessment/engine";
import { fromQuery, toQuery } from "../_lib/assessment/params";
import { ResultsNotice, ResultsSkeleton, ResultsView } from "./results-view";

export const metadata: Metadata = { title: "Resulta — KaBatas" };

export default function ResultsPage({ searchParams }: PageProps<"/results">) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

// Computed on the server; the client view never recalculates.
async function Results({ searchParams }: Pick<PageProps<"/results">, "searchParams">) {
  const input = fromQuery(await searchParams);

  if (!input) return <ResultsNotice kind="empty" />;

  const outcome = assess(input);
  const query = toQuery(input);
  const editHref = `/assessment?${toQuery(input, { step: "0" })}`;

  if (!outcome.ok) return <ResultsNotice kind="incomplete" missing={outcome.missing} editHref={editHref} />;

  return <ResultsView result={outcome.result} query={query} editHref={editHref} />;
}
