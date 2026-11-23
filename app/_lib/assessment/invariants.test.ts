import { describe, expect, it } from "vitest";
import { assess } from "./engine";
import { cases, estafaBrackets, offenseList, pruneAnswers, sources, theftBrackets } from "./offenses";
import { allStrings, expectNone, reachableAnswers } from "./test-utils";
import type { Answers, Bracket, Lang, OffenseId } from "./types";

/*
 * Guarantees that must hold for EVERY answer set a user can reach, for every offense.
 * Each check collects its failures and reports the count and the first 20 answer sets.
 */

/** Hosts a legal source may link to. Add a host here deliberately, never inline. */
const ALLOWED_SOURCE_HOSTS = ["lawphil.net", "issuances-library.senate.gov.ph"];

/** Where each offense's penalty comes from: its bracket table, and the answer that picks the row. */
const bracketTables: Partial<Record<OffenseId, { table: Bracket[]; answer: string }>> = {
  theft: { table: theftBrackets, answer: "value" },
  estafa: { table: estafaBrackets, answer: "amount" },
};

const LANGS: Lang[] = ["fil", "en", "hil"];
const UNSURE = new Set(["unsure", "unknown"]);
const definedSources = new Set<object>([...Object.values(sources), ...Object.values(cases)]);

// Every reachable path, assessed once. Answers are frozen, so an engine that mutates them throws.
const paths = offenseList.flatMap((offense) =>
  reachableAnswers(offense).map((answers) => ({ offense, answers: Object.freeze(answers) as Answers })),
);
const assessed = paths.map((p) => ({ ...p, outcome: assess({ offense: p.offense.id, via: "manual", answers: p.answers }) }));
const results = assessed.flatMap((a) => (a.outcome.ok ? [{ offense: a.offense.id, answers: a.answers, result: a.outcome.result }] : []));

type Case = (typeof results)[number];
const where = (c: Case) => `${c.offense} ${JSON.stringify(c.answers)}`;
const counts = Object.fromEntries(offenseList.map((o) => [o.id, paths.filter((p) => p.offense.id === o.id).length]));

function check(fn: (c: Case) => (string | false | undefined)[]): string[] {
  const failures: string[] = [];
  for (const c of results) {
    const problems = fn(c).filter(Boolean);
    if (problems.length > 0) failures.push(`${where(c)}: ${problems.join("; ")}`);
  }
  return failures;
}

describe(`every reachable answer set (theft ${counts.theft}, estafa ${counts.estafa}, noise ${counts.noise})`, () => {
  it("the walk covers every offense, and every path is complete and already pruned", () => {
    for (const offense of offenseList) expect(counts[offense.id], offense.id).toBeGreaterThan(0);
    // Every status the engine can return is reached, so no check below passes on an empty set.
    expect(new Set(results.map((c) => c.result.status))).toEqual(
      new Set(["penalty", "table", "civil", "exempt", "out-of-scope", "pending-data", "unsupported"]),
    );
    expectNone(
      assessed.filter((a) => !a.outcome.ok).map((a) => `${a.offense.id} ${JSON.stringify(a.answers)}`),
      "paths the engine refused as incomplete",
    );
    expectNone(
      paths
        .filter((p) => JSON.stringify(pruneAnswers(p.offense, p.answers)) !== JSON.stringify(p.answers))
        .map((p) => `${p.offense.id} ${JSON.stringify(p.answers)}`),
      "paths that pruneAnswers would change",
    );
  });

  it("has text in all three languages, with no undefined and no double spaces", () => {
    const failures = check(({ result: r }) => [
      ...(["explain", "offenseName"] as const).flatMap((field) => [
        ...LANGS.filter((l) => !r[field][l]?.trim()).map((l) => `${field}.${l} empty`),
        new Set(LANGS.map((l) => r[field][l])).size < LANGS.length && `${field} repeats a language`,
      ]),
      ...allStrings(r).flatMap((s) => [
        /undefined|NaN|\[object /.test(s) && `“${s.slice(0, 60)}” has undefined/NaN/[object`,
        /\s{2,}/.test(s) && `“${s.slice(0, 60)}” has a double space`,
      ]),
    ]);
    expectNone(failures, "results with missing or broken text");
  }, 60_000);

  it("has a penalty only when status is penalty, and a table only when status is table", () => {
    const failures = check(({ result: r }) => [
      (r.penalty !== undefined) !== (r.status === "penalty") && `status ${r.status} with penalty=${!!r.penalty}`,
      (r.table !== undefined) !== (r.status === "table") && `status ${r.status} with table=${!!r.table}`,
    ]);
    expectNone(failures, "results whose penalty/table disagree with status");
  });

  it("takes every penalty and table from that offense's bracket table", () => {
    const failures = check(({ offense, answers, result: r }) => {
      const source = bracketTables[offense];
      if (!source) return [r.penalty && "penalty without a bracket table", r.table && "table without a bracket table"];
      const row = source.table.find((b) => b.value === answers[source.answer]);
      const rows = source.table.map(({ label, penaltyName, min, max }) => ({ label, penaltyName, min, max }));
      return [
        r.penalty && !row && `penalty for “${answers[source.answer]}”, which has no bracket`,
        r.penalty &&
          row &&
          JSON.stringify({ name: r.penalty.name, min: r.penalty.min, max: r.penalty.max }) !==
            JSON.stringify({ name: row.penaltyName, min: row.min, max: row.max }) &&
          `penalty differs from bracket ${row.value}`,
        r.penalty && row && r.ruleId !== row.ruleId && `ruleId ${r.ruleId}, bracket says ${row.ruleId}`,
        r.table && JSON.stringify(r.table) !== JSON.stringify(rows) && "table differs from the bracket table",
      ];
    });
    expectNone(failures, "penalties or tables not taken from the bracket tables");
  });

  it(`cites sources only on ${ALLOWED_SOURCE_HOSTS.join(" or ")}, defined once in offenses.ts`, () => {
    const failures = check(({ result: r }) =>
      r.legalBasis.sources.flatMap((s) => {
        const url = new URL(s.url);
        return [
          url.protocol !== "https:" && `${s.url} is not https`,
          !ALLOWED_SOURCE_HOSTS.includes(url.hostname) && `${s.url} is not on an allowed host`,
          !definedSources.has(s) && `${s.title} is written inline, not taken from sources/cases`,
        ];
      }),
    );
    expectNone(failures, "results with a disallowed or inline source");
  });

  it("is deterministic and never changes the answers it is given", () => {
    const failures = check(({ offense, answers, result }) => {
      const again = assess({ offense, via: "manual", answers });
      return [!again.ok && "second run incomplete", again.ok && JSON.stringify(again.result) !== JSON.stringify(result) && "second run differs"];
    });
    expectNone(failures, "results that change between runs");
  }, 60_000);

  it("has a stable ruleId that starts with the offense id", () => {
    expectNone(
      check(({ offense, result: r }) => [!r.ruleId.startsWith(`${offense}.`) && `ruleId “${r.ruleId}”`]),
      "results with a malformed ruleId",
    );
  });
});

/*
 * CLAUDE.md: “Hindi sigurado” / “Hindi ko alam” answers never stand in for a fact; they go in
 * uncertainty.missing. (Until 24 Nov 2026, same city and the estafa loan amount were pinned here as
 * KNOWN GAPs; the engine now records them, so every unsure answer is checked.)
 */
const unsureQuestions = (c: Case) =>
  Object.entries(c.answers)
    .filter(([, v]) => UNSURE.has(v))
    .map(([q]) => q);

const SAME_CITY_FACT = "Kung nakatira kayo sa iisang lungsod o bayan";

describe("unsure answers (CLAUDE.md)", () => {
  it("every “Hindi sigurado” / “Hindi ko alam” answer leaves uncertainty.missing non-empty", () => {
    expect(results.filter((c) => unsureQuestions(c).length > 0).length).toBeGreaterThan(0);
    const failures = check((c) => {
      const unsure = unsureQuestions(c);
      return [unsure.length > 0 && c.result.uncertainty.missing.length === 0 && `unsure ${unsure.join(", ")} but nothing missing`];
    });
    expectNone(failures, "results that drop an unsure answer");
  });

  // Compared with the same answers and same city = "no": the only difference may be the one
  // added barangay entry. The headline, explanation and everything else stay identical.
  it("a same-city “Hindi ko alam” is listed, but changes nothing else", () => {
    const unknownCity = results.filter((c) => c.answers.sameCity === "unknown");
    for (const offense of offenseList) expect(unknownCity.some((c) => c.offense === offense.id), offense.id).toBe(true);
    const failures = check((c) => {
      if (c.answers.sameCity !== "unknown") return [];
      const other = assess({ offense: c.offense, via: "manual", answers: { ...c.answers, sameCity: "no" } });
      if (!other.ok) return ["same answers with same city = no are incomplete"];
      const r = c.result;
      const u = r.uncertainty;
      const v = other.result.uncertainty;
      // answersUsed differs by design (it shows the same-city answer itself).
      const rest = (x: typeof r) => JSON.stringify({ ...x, uncertainty: null, answersUsed: null });
      return [
        rest(r) !== rest(other.result) && "result differs from same city = no beyond the missing list",
        JSON.stringify(u.missing.map((m) => m.fact)) !== JSON.stringify([...v.missing.map((m) => m.fact), SAME_CITY_FACT]) &&
          `missing is ${JSON.stringify(u.missing.map((m) => m.fact))}`,
        JSON.stringify(u.review) !== JSON.stringify(v.review) && "review list differs",
        r.barangay && "barangay is true without knowing the city",
      ];
    });
    expectNone(failures, "results that mishandle an unknown same city");
  });
});

describe("estafa review items (CLAUDE.md)", () => {
  it("every estafa result lists the interpretations a lawyer hasn't confirmed", () => {
    expectNone(
      check(({ offense, result: r }) => [offense === "estafa" && r.uncertainty.review.length === 0 && `${r.ruleId} has no review items`]),
      "estafa results without review items",
    );
  });
});
