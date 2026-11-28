import { describe, expect, it } from "vitest";
import { assess } from "../engine";
import { nextStepsFor, roles } from "../next-steps";
import {
  assistance,
  cases,
  estafaBrackets,
  glossary,
  localizeBracketText,
  offenseList,
  sources,
  splitPenaltyTerms,
  theftBrackets,
} from "../offenses";
import type { Lang, LocalizedText } from "../types";
import { expectNone, reachableAnswers } from "./test-utils";

// Filipino is the original; English and Hiligaynon are translations (not yet reviewed by counsel).
// These checks keep a translation from changing a legal value or silently falling back to Filipino.

const OTHER: Exclude<Lang, "fil">[] = ["en", "hil"];

const isLocalized = (v: unknown): v is LocalizedText =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).sort().join() === "en,fil,hil" &&
  Object.values(v).every((x) => typeof x === "string");

function localized(v: unknown, path: string): [string, LocalizedText][] {
  if (isLocalized(v)) return [[path, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => localized(x, `${path}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => localized(x, `${path}.${k}`));
  return [];
}

const digits = (s: string) => (s.match(/\d+/g) ?? []).sort().join(" ");
// Words that only appear in Filipino prose; a translation containing the same sentence fell back.
const FILIPINO_PROSE = /\b(ang|ng|mga|hindi|kung|ito|para)\b/i;

function problems([path, text]: [string, LocalizedText]): string[] {
  const out: string[] = [];
  for (const lang of OTHER) {
    if (!text[lang]?.trim()) out.push(`${path}.${lang} is empty`);
    else if (digits(text[lang]) !== digits(text.fil))
      out.push(`${path}.${lang} has numbers “${digits(text[lang])}”, Filipino has “${digits(text.fil)}”`);
    if (FILIPINO_PROSE.test(text.fil) && text[lang] === text.fil) out.push(`${path}.${lang} is the Filipino text`);
  }
  return out;
}

const results = offenseList.flatMap((offense) =>
  reachableAnswers(offense).flatMap((answers) => {
    const outcome = assess({ offense: offense.id, via: "manual", answers });
    return outcome.ok ? [outcome.result] : [];
  }),
);

describe("translations of the legal content", () => {
  it("covers the questions, sources, glossary and next-step roles in all three languages, numbers unchanged", () => {
    const data = { offenseList, sources, cases, assistance, glossary, roles };
    const found = localized(data, "data");
    expect(found.length).toBeGreaterThan(100);
    expectNone(found.flatMap(problems), "data translations with a problem");
  });

  it("covers every reachable result and its next steps, numbers unchanged", () => {
    const failures = new Set<string>();
    for (const r of results) {
      const steps = roles.map((role) => nextStepsFor(r, role.id));
      for (const p of localized({ r, steps }, r.ruleId).flatMap(problems)) failures.add(p);
    }
    expectNone([...failures], "result translations with a problem");
  }, 60_000);
});

describe("bracket labels and penalty names", () => {
  const brackets = [...theftBrackets, ...estafaBrackets];

  it("are left exactly as written in Filipino", () => {
    for (const b of brackets) {
      expect(localizeBracketText(b.label, "fil")).toBe(b.label);
      expect(localizeBracketText(b.penaltyName, "fil")).toBe(b.penaltyName);
    }
  });

  it.each(OTHER)("in %s keep every amount and penalty term, and no Filipino connecting word", (lang) => {
    for (const b of brackets) {
      for (const text of [b.label, b.penaltyName]) {
        const out = localizeBracketText(text, lang);
        expect(out.replace(/[^₱\d,–]/g, ""), out).toBe(text.replace(/[^₱\d,–]/g, ""));
        expect(out, text).not.toMatch(/\b(at|hanggang|pababa|buong saklaw)\b/);
        const terms = (s: string) => splitPenaltyTerms(s).flatMap((p) => (typeof p === "string" ? [] : [p.term]));
        expect(terms(out), out).toEqual(terms(text));
      }
    }
  });
});
