import { describe, expect, it } from "vitest";
import { assess } from "../engine";
import { cases, estafaBrackets, offenseList, pruneAnswers, sources, theftBrackets } from "../offenses";
import { allStrings, expectNone, reachableAnswers } from "./test-utils";
import type { Answers, Bracket, Lang, OffenseId } from "../types";

// officialgazette.gov.ph and elibrary.judiciary.gov.ph: Chloe's robbery pack names them as the sources of
// Art. 293 and of Art. 294 as amended by RA 7659.
const ALLOWED_SOURCE_HOSTS = ["lawphil.net", "issuances-library.senate.gov.ph", "officialgazette.gov.ph", "elibrary.judiciary.gov.ph"];

const bracketTables: Partial<Record<OffenseId, { table: Bracket[]; answer: string }>> = {
  theft: { table: theftBrackets, answer: "value" },
  estafa: { table: estafaBrackets, answer: "amount" },
};

const LANGS: Lang[] = ["fil", "en", "hil"];
const UNSURE = new Set(["unsure", "unknown"]);
const definedSources = new Set<object>([...Object.values(sources), ...Object.values(cases)]);

// Frozen, so an engine that mutates answers throws.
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

describe(`every reachable answer set (theft ${counts.theft}, estafa ${counts.estafa}, robbery ${counts.robbery})`, () => {
  it("the walk covers every offense, and every path is complete and already pruned", () => {
    for (const offense of offenseList) expect(counts[offense.id], offense.id).toBeGreaterThan(0);
    // Guards against checks passing on an empty set.
    expect(new Set(results.map((c) => c.result.status))).toEqual(
      new Set(["penalty", "table", "civil", "exempt", "out-of-scope", "unsupported"]),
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

  // Bracket labels are written in Filipino; English and Hiligaynon must show them through
  // localizeBracketText, never raw (“Because the amount is ₱40,000 pababa”).
  it("never shows a Filipino bracket label in an English or Hiligaynon explanation", () => {
    const failures = check(({ result: r }) =>
      (["en", "hil"] as const).map((l) => {
        const m = r.explain[l].match(/\b(pababa|hanggang|buong saklaw)\b/);
        return m ? `explain.${l} has “${m[0]}”` : false;
      }),
    );
    expectNone(failures, "explanations with Filipino bracket words");
    const lowest = results.find((c) => c.offense === "estafa" && c.answers.amount === "le40k" && c.result.status === "penalty")!;
    expect(lowest.result.explain.en).toContain("₱40,000 or less");
    expect(lowest.result.explain.hil).toContain("₱40,000 pakubos");
    expect(lowest.result.explain.fil).toContain("₱40,000 pababa");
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

  // Only the barangay entry may differ from same city = "no".
  it("a same-city “Hindi ko alam” is listed, but changes nothing else", () => {
    const unknownCity = results.filter((c) => c.answers.sameCity === "unknown");
    // Robbery never asks: it has no barangay step and no penalty range.
    for (const offense of offenseList.filter((o) => o.id !== "robbery"))
      expect(unknownCity.some((c) => c.offense === offense.id), offense.id).toBe(true);
    expect(unknownCity.some((c) => c.offense === "robbery")).toBe(false);
    const failures = check((c) => {
      if (c.answers.sameCity !== "unknown") return [];
      const other = assess({ offense: c.offense, via: "manual", answers: { ...c.answers, sameCity: "no" } });
      if (!other.ok) return ["same answers with same city = no are incomplete"];
      const r = c.result;
      const u = r.uncertainty;
      const v = other.result.uncertainty;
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

// Robbery is information and referral only (Chloe's pack, decided Dec 7): no penalty, no table, no
// number from the statute, and no amount, for any answer set.
describe("robbery computes nothing (every reachable answer set)", () => {
  const robbery = results.filter((c) => c.offense === "robbery");
  const PENALTY_WORDS = /reclusi|prisi[oó]n|arresto|perpetua|\btemporal\b|\bperiod\b|₱|\bpesos?\b|\d+\s*(taon|tuig|years?|buwan|months?)/i;
  // Art. 294's text includes the death penalty, so the result says RA 9346 prohibits it: that one sentence is allowed.
  const withoutDeathNote = (s: string) => s.replace(/(Paalala|Note):.*?RA 9346[^.]*\./g, "");

  it("walks both the referral and the question paths", () => {
    expect(robbery.length).toBeGreaterThan(100);
    expect(robbery.some((c) => c.answers.harm === "yes")).toBe(true);
    expect(robbery.some((c) => c.answers.manner === "force")).toBe(true);
    expect(robbery.some((c) => c.answers.manner === "violence")).toBe(true);
  });

  it("is always unsupported, with no penalty and no table", () => {
    expectNone(
      robbery.flatMap((c) => [
        c.result.status !== "unsupported" && `${where(c)}: status ${c.result.status}`,
        c.result.penalty && `${where(c)}: has a penalty`,
        c.result.table && `${where(c)}: has a table`,
        c.result.uncertainty.unsupported.length === 0 && `${where(c)}: says nothing is unsupported`,
        c.result.barangay && `${where(c)}: sends robbery to the barangay`,
      ]).filter((f): f is string => !!f),
      "robbery results that compute something",
    );
  });

  it("shows no penalty name, duration or peso amount in any text", () => {
    const failures = robbery.flatMap((c) => {
      const shown = allStrings({ ...c.result, legalBasis: null, answersUsed: null }).map(withoutDeathNote);
      return shown.filter((t) => PENALTY_WORDS.test(t)).map((t) => `${where(c)}: “${t.slice(0, 80)}”`);
    });
    expectNone(failures, "robbery texts with a penalty name, duration or amount");
  });

  it("cites Art. 293, plus Art. 294 or Arts. 299 and 302 when it says robbery may apply", () => {
    expectNone(
      robbery.flatMap((c) => {
        const { article } = c.result.legalBasis;
        const possible = c.result.headline === "Maaaring Robbery";
        return [
          !article.includes("Art. 293") && `${where(c)}: article “${article}” has no Art. 293`,
          !c.result.provision.includes("Art. 293") && `${where(c)}: provision “${c.result.provision}” has no Art. 293`,
          possible && c.answers.manner === "violence" && !article.includes("Art. 294") && `${where(c)}: no Art. 294`,
          possible && c.answers.manner === "force" && !(article.includes("Art. 299") && article.includes("Art. 302")) && `${where(c)}: no Art. 299/302`,
          c.answers.harm !== "no" && !article.includes("Art. 294") && `${where(c)}: referral without Art. 294`,
        ];
      }).filter((f): f is string => !!f),
      "robbery results with the wrong article",
    );
  });

  // The serious-harm referral leaves the death-penalty sentence out: the person may have just told us
  // someone died (Gly, Dec 10). Every other result that cites Art. 294 says RA 9346 prohibits it.
  it("says RA 9346 prohibits the death penalty wherever it explains Art. 294, except on the serious-harm referral", () => {
    const cited = robbery.filter((c) => c.result.legalBasis.article.includes("Art. 294"));
    const referral = cited.filter((c) => c.answers.harm !== "no");
    const explained = cited.filter((c) => c.answers.harm === "no");
    expect(referral.length).toBeGreaterThan(0);
    expect(explained.length).toBeGreaterThan(0);
    for (const lang of LANGS) {
      expectNone(
        explained.filter((c) => !c.result.explain[lang].includes("RA 9346")).map(where),
        `Art. 294 results without the RA 9346 note (${lang})`,
      );
      expectNone(
        referral.filter((c) => /RA 9346|kamatayan|kamatayon|death/i.test(c.result.explain[lang])).map(where),
        `serious-harm referrals that mention the death penalty (${lang})`,
      );
    }
    expect(cited.every((c) => c.result.legalBasis.sources.includes(sources.ra9346))).toBe(true);
  });

  it("every “Hindi sigurado” lands in missing, and a serious-harm “yes” or “not sure” asks nothing else", () => {
    expectNone(
      robbery.flatMap((c) => {
        const unsure = unsureQuestions(c);
        return [
          unsure.length > 0 && c.result.uncertainty.missing.length < unsure.length && `${where(c)}: ${unsure.length} unsure, ${c.result.uncertainty.missing.length} missing`,
          c.answers.harm !== "no" && Object.keys(c.answers).length > 1 && `${where(c)}: asked more after a serious-harm yes or not sure`,
        ];
      }).filter((f): f is string => !!f),
      "robbery results that drop an unsure answer or keep asking",
    );
  });

  it("holds no robbery bracket table anywhere", async () => {
    const offensesModule = await import("../offenses");
    expect(Object.keys(offensesModule).filter((k) => /robbery/i.test(k) && /bracket/i.test(k))).toEqual([]);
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

describe("assess() doesn't trust its input", () => {
  const theft: Answers = {
    owner: "mine",
    consent: "no",
    manner: "stealth",
    kind: "ordinary",
    offender: "stranger",
    occasion: "no",
    value: "5k-20k",
  };
  const run = (offense: OffenseId, answers: Answers) => assess({ offense, via: "manual", answers });

  it("treats a value that isn't a real choice as unanswered, instead of crashing or guessing", () => {
    expect(run("theft", { ...theft, value: "lots" })).toEqual({ ok: false, missing: 1 });
    // Without pruning, an unknown mode would be read as deceit.
    expect(run("estafa", { mode: "xyz", amount: "le40k", demand: "none" })).toMatchObject({ ok: false });
  });

  it("ignores leftover answers to questions that aren't asked", () => {
    const clean = run("theft", theft);
    expect(run("theft", { ...theft, possession: "unsure" })).toEqual(clean);
    expect(run("theft", { ...theft, trustAccess: "unsure" })).toEqual(clean);
    expect(run("theft", { ...theft, sameCity: "unknown", extra: "x" })).toEqual(clean);
  });
});
