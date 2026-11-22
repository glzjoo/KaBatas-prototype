import type { Metadata } from "next";
import { Suspense } from "react";
import { classify } from "../_lib/assessment/classify";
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
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 1000) : "";

  // 1) Editing from /results: answers arrive in the URL.  2) New scenario from the homepage.
  const fromResults = fromQuery(sp);
  let initial: Draft | null = null;
  let unsupported = false;

  if (fromResults) {
    const step = Number(typeof sp.step === "string" ? sp.step : 0);
    initial = { ...fromResults, step: Number.isFinite(step) ? step : 0 };
  } else if (q) {
    const offense = classify(q);
    if (offense) initial = { offense, via: "keyword", answers: {}, step: 0 };
    else unsupported = true;
  }

  // Next.js keeps visited pages mounted in the background, so without a key, opening
  // "Baguhin ang sagot" would revive the old flow state instead of loading these answers.
  const flowKey = fromResults ? toQuery(fromResults) : q || "resume";

  return (
    <AssessmentFlow key={flowKey} initial={initial} scenario={q || null} unsupported={unsupported} />
  );
}
