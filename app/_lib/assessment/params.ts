import { isOffenseId, offenses, pruneAnswers } from "./offenses";
import type { Answers, OffenseId, Via } from "./types";

type SearchParams = Record<string, string | string[] | undefined>;

export type AssessmentInput = { offense: OffenseId; via: Via; answers: Answers };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Answers travel in the URL (not the free-text scenario), so results survive a refresh. */
export function toQuery({ offense, via, answers }: AssessmentInput, extra?: Record<string, string>) {
  const p = new URLSearchParams({ o: offense, via, ...answers, ...extra });
  return p.toString();
}

export function fromQuery(sp: SearchParams): AssessmentInput | null {
  const o = first(sp.o);
  if (!isOffenseId(o)) return null;
  const offense = offenses[o];
  const raw: Answers = {};
  for (const q of offense.questions) {
    const v = first(sp[q.id]);
    if (v) raw[q.id] = v;
  }
  return {
    offense: o,
    via: first(sp.via) === "manual" ? "manual" : "keyword",
    answers: pruneAnswers(offense, raw),
  };
}
