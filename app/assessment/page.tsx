import type { Metadata } from "next";
import { Suspense } from "react";
import { fromQuery, toQuery } from "../_lib/assessment/params";
import type { Draft } from "../_lib/assessment/storage";
import { AssessmentFlow, AssessmentSkeleton } from "./assessment-flow";

export const metadata: Metadata = { title: "Pagsusuri — KaBatas" };

export default function AssessmentPage({ searchParams }: PageProps<"/assessment">) {
  return (
    <Suspense fallback={<AssessmentSkeleton />}>
      <Assessment searchParams={searchParams} />
    </Suspense>
  );
}

async function Assessment({ searchParams }: Pick<PageProps<"/assessment">, "searchParams">) {
  const sp = await searchParams;

  // URL: ?o=offense&answers, or ?u=1 when unmatched; &n gives each story a fresh flow. Never the story.
  const fromResults = fromQuery(sp);
  const unsupported = !fromResults && sp.u === "1";
  const step = Number(typeof sp.step === "string" ? sp.step : 0);
  const initial: Draft | null = fromResults ? { ...fromResults, step: Number.isFinite(step) ? step : 0 } : null;

  // Kept-mounted pages would otherwise revive the old flow state.
  const n = typeof sp.n === "string" ? sp.n : "";
  const flowKey = `${fromResults ? toQuery(fromResults) : unsupported ? "unsupported" : "resume"}:${n}`;

  return <AssessmentFlow key={flowKey} initial={initial} unsupported={unsupported} />;
}
