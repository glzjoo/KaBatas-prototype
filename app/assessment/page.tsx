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

  // The free-text story never reaches this page: the homepage classifies it through a POST to
  // /api/classify and keeps it in sessionStorage. The URL carries only:
  //   ?o=<offense>&via=…[&answers…]  a new story's offense, or answers when editing from /results
  //   ?u=1                           the story matched no offense we cover (show the picker)
  //   &n=<id>                        a one-off id so each new story gets a fresh flow
  const fromResults = fromQuery(sp);
  let initial: Draft | null = null;
  const unsupported = !fromResults && sp.u === "1";

  if (fromResults) {
    const step = Number(typeof sp.step === "string" ? sp.step : 0);
    initial = { ...fromResults, step: Number.isFinite(step) ? step : 0 };
  }

  // Next.js keeps visited pages mounted in the background, so without a key, opening
  // "Baguhin ang sagot" or starting a new story would revive the old flow state.
  const n = typeof sp.n === "string" ? sp.n : "";
  const flowKey = `${fromResults ? toQuery(fromResults) : unsupported ? "unsupported" : "resume"}:${n}`;

  return <AssessmentFlow key={flowKey} initial={initial} unsupported={unsupported} />;
}
