/**
 * Helpers shared by the test files. Not a test itself, and not imported by the app.
 */
import { assess } from "./engine";
import type { Answers, Offense, OffenseId, Result } from "./types";

/**
 * Every complete answer set a user can reach for an offense.
 *
 * Each question's `when` depends only on questions before it, so taking the first question
 * that is shown and not yet answered, and branching on each of its choices, visits every
 * reachable path exactly once.
 */
export function reachableAnswers(offense: Offense): Answers[] {
  const out: Answers[] = [];
  const walk = (answers: Answers) => {
    const next = offense.questions.find((q) => !(q.id in answers) && (!q.when || q.when(answers)));
    if (!next) {
      out.push(answers);
      return;
    }
    for (const c of next.choices) walk({ ...answers, [next.id]: c.value });
  };
  walk({});
  return out;
}

export function assessOrThrow(offense: OffenseId, answers: Answers): Result {
  const outcome = assess({ offense, via: "manual", answers });
  if (!outcome.ok) throw new Error(`${offense}: ${outcome.missing} unanswered for ${JSON.stringify(answers)}`);
  return outcome.result;
}

/** Every string anywhere inside a value (object fields, array items, nested). */
export function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}

/** Fails with the count and the first 20 cases, instead of a diff of thousands. */
export function expectNone(failures: string[], what: string) {
  if (failures.length > 0) throw new Error(`${failures.length} ${what}:\n${failures.slice(0, 20).join("\n")}`);
}
