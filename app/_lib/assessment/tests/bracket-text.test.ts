import { describe, expect, it } from "vitest";
import { estafaBrackets, localizeBracketText, splitPenaltyTerms, theftBrackets } from "../offenses";
import type { Lang } from "../types";

// Bracket labels and penalty names stay in Filipino as written; other languages only swap the
// connecting words. These checks keep a translation from changing an amount or a penalty term.

const OTHER: Exclude<Lang, "fil">[] = ["en", "hil"];
const brackets = [...theftBrackets, ...estafaBrackets];
const terms = (s: string) => splitPenaltyTerms(s).flatMap((p) => (typeof p === "string" ? [] : [p.term]));

describe("localizeBracketText", () => {
  it("leaves Filipino exactly as written", () => {
    for (const b of brackets) {
      expect(localizeBracketText(b.label, "fil")).toBe(b.label);
      expect(localizeBracketText(b.penaltyName, "fil")).toBe(b.penaltyName);
    }
  });

  it.each(OTHER)("in %s keeps every amount and penalty term, and no Filipino connecting word", (lang) => {
    for (const b of brackets) {
      for (const text of [b.label, b.penaltyName]) {
        const out = localizeBracketText(text, lang);
        expect(out.replace(/[^₱\d,–]/g, ""), out).toBe(text.replace(/[^₱\d,–]/g, ""));
        expect(out, text).not.toMatch(/\b(at|higit|hanggang|pababa|buong saklaw)\b/);
        expect(terms(out), out).toEqual(terms(text));
      }
    }
  });

  // Written by hand, not derived from the swap table.
  it.each([
    ["₱500 pababa", "₱500 or less", "₱500 pakubos"],
    ["Arresto mayor (minimum at medium)", "Arresto mayor (minimum and medium)", "Arresto mayor (minimum kag medium)"],
    ["Arresto mayor (buong saklaw)", "Arresto mayor (full range)", "Arresto mayor (bug-os nga sakop)"],
    [
      "Arresto mayor (medium) hanggang prisión correccional (minimum)",
      "Arresto mayor (medium) to prisión correccional (minimum)",
      "Arresto mayor (medium) tubtob sa prisión correccional (minimum)",
    ],
    ["higit ₱5,000 hanggang ₱20,000", "over ₱5,000 up to ₱20,000", "labaw sa ₱5,000 tubtob sa ₱20,000"],
  ])("%s", (fil, en, hil) => {
    expect(localizeBracketText(fil, "en")).toBe(en);
    expect(localizeBracketText(fil, "hil")).toBe(hil);
  });

  it("does not touch 'at' inside other words", () => {
    expect(localizeBracketText("Prisión mayor (maximum)", "en")).toBe("Prisión mayor (maximum)");
  });
});
