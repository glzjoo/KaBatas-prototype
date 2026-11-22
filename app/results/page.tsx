import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { primaryButton } from "../_components/button-styles";
import { assess } from "../_lib/assessment/engine";
import { fromQuery, toQuery } from "../_lib/assessment/params";
import { ResultsView } from "./results-view";

export const metadata: Metadata = { title: "Resulta — KaBatas" };

export default function ResultsPage({ searchParams }: PageProps<"/results">) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" className="@container flex-1 px-page py-page">
      <span className="sr-only">Kinakalkula ang resulta…</span>
      <div className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-9 w-1/2 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-4 w-3/4 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-40 rounded-2xl bg-paper-deep motion-safe:animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-paper-deep motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

// The penalty is computed here on the server by the rules engine; the client view only
// displays it and never recalculates anything.
async function Results({ searchParams }: Pick<PageProps<"/results">, "searchParams">) {
  const input = fromQuery(await searchParams);

  if (!input) {
    return (
      <Notice title="Walang resultang maipapakita" body="Kailangan munang sagutin ang mga tanong ng pagsusuri.">
        <Link href="/" className={primaryButton}>
          Magsimula ng pagsusuri
        </Link>
      </Notice>
    );
  }

  const outcome = assess(input);
  const query = toQuery(input);
  const editHref = `/assessment?${toQuery(input, { step: "0" })}`;

  if (!outcome.ok) {
    return (
      <Notice
        title="Kulang pa ang mga sagot"
        body={`May ${outcome.missing} tanong pang kailangang sagutin bago makalkula ang resulta.`}
      >
        <Link href={editHref} className={primaryButton}>
          Ituloy ang pagsusuri
        </Link>
      </Notice>
    );
  }

  return <ResultsView result={outcome.result} query={query} editHref={editHref} />;
}

function Notice({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center px-page py-page">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-2 text-[15px] text-muted">{body}</p>
        <div className="mt-6 flex justify-center">{children}</div>
      </div>
    </div>
  );
}
