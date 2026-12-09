import { describe, expect, it } from "vitest";
import { estafaBrackets, localizeBracketText, offenseList, theftBrackets } from "../offenses";
import type { Lang, LocalizedText } from "../types";

const langs: Lang[] = ["fil", "en", "hil"];

// Every question text, as [path, text]. English and Hiligaynon are drafts; these tests make sure a
// translation can never add, drop or change a number, peso amount or citation.
const texts: [string, LocalizedText][] = offenseList.flatMap((o) =>
  o.questions.flatMap((q) => {
    const at = `${o.id}.${q.id}`;
    return [
      [`${at}.title`, q.title],
      [`${at}.help`, q.help],
      [`${at}.why`, q.why],
      [`${at}.summaryLabel`, q.summaryLabel],
      ...q.choices.flatMap((c) => [
        [`${at}.${c.value}.label`, c.label] as [string, LocalizedText],
        ...(c.hint ? [[`${at}.${c.value}.hint`, c.hint] as [string, LocalizedText]] : []),
      ]),
    ] as [string, LocalizedText][];
  }),
);

const numbers = (s: string) => (s.match(/\d[\d,.]*\d|\d/g) ?? []).sort();
const citations = (s: string) =>
  (s.match(/\b(?:RA|PD) \d+|Sec\. \d+|[A-Z][\w-]+ v\. [A-Z][\w.-]+|Anti-Carnapping Act/g) ?? []).sort();

describe("question text", () => {
  it("has every question text", () => {
    expect(texts.length).toBeGreaterThan(150);
  });

  it.each(langs)("%s is filled for every question text", (lang) => {
    for (const [path, t] of texts) expect(t[lang]?.trim(), `${lang} ${path}`).toBeTruthy();
  });

  it("keeps every number and peso amount from the Filipino", () => {
    for (const [path, t] of texts) {
      expect(numbers(t.en), `en ${path}`).toEqual(numbers(t.fil));
      expect(numbers(t.hil), `hil ${path}`).toEqual(numbers(t.fil));
    }
  });

  it("keeps every law and case citation from the Filipino", () => {
    for (const [path, t] of texts) {
      expect(citations(t.en), `en ${path}`).toEqual(citations(t.fil));
      expect(citations(t.hil), `hil ${path}`).toEqual(citations(t.fil));
    }
  });

  it("keeps the article numbers from the Filipino", () => {
    const arts = (s: string) => (s.match(/Art\. \d+(?: (?:at|and|kag) \d+)?/g) ?? []).map((a) => a.match(/\d+/g)!.join("+"));
    for (const [path, t] of texts) {
      expect(arts(t.en), `en ${path}`).toEqual(arts(t.fil));
      expect(arts(t.hil), `hil ${path}`).toEqual(arts(t.fil));
    }
  });

  it("translates every question title", () => {
    for (const [path, t] of texts.filter(([p]) => p.endsWith(".title"))) {
      expect(t.en, path).not.toBe(t.fil);
      expect(t.hil, path).not.toBe(t.fil);
    }
  });

  it("takes amount choices from the bracket tables, never retyped", () => {
    const amountChoices = offenseList.flatMap((o) => o.questions).filter((q) => q.id === "value" || q.id === "amount");
    const brackets = [...theftBrackets, ...estafaBrackets];
    for (const q of amountChoices) {
      for (const c of q.choices) {
        const b = brackets.find((x) => x.value === c.value);
        if (!b) continue;
        // A choice starts with a capital; the label is lower case so it reads inside a sentence.
        const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
        for (const lang of langs) expect(c.label[lang]).toBe(cap(localizeBracketText(b.label, lang)));
      }
    }
  });

  it("names the stranger choice exactly in the offender help text", () => {
    const q = offenseList.find((o) => o.id === "theft")!.questions.find((x) => x.id === "offender")!;
    const stranger = q.choices.find((c) => c.value === "stranger")!;
    for (const lang of langs) expect(q.help[lang]).toContain(`“${stranger.label[lang]}”`);
  });
});
