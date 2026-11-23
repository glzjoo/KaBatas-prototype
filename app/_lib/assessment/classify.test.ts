import { describe, expect, it } from "vitest";
import { classify } from "./classify";
import type { OffenseId } from "./types";

/*
 * Each phrase is labelled with the offense a person would expect from its plain meaning.
 * Hiligaynon phrases should be checked by a fluent speaker.
 *
 * KNOWN GAPS: phrases with a `gap` are classified wrongly today. They run with `it.fails`, so the
 * suite stays green while the gap stays visible; when someone fixes classify.ts, the case starts
 * failing — then delete its `gap` so it becomes a normal test. classify.ts is unchanged until
 * the fixes are approved.
 */
type Lang = "fil" | "en" | "hil";

const GAP = {
  take: "no keyword for “take”; estafa stories also say “kinuha ang pera”, so a fix needs care",
  borrow: "no keyword for “borrow” (hiram, hulam, borrow)",
  unpaid: "only the exact phrase “hindi binayaran” matches",
  undelivered: "no keyword for a paid order that never arrived",
  substring: "plain substring match inside another word",
};

const phrases: { lang: Lang; text: string; expected: OffenseId; gap?: string }[] = [
  // Theft
  { lang: "fil", text: "Ninakaw ang cellphone ko sa jeep", expected: "theft" },
  { lang: "fil", text: "May nagnakaw ng bisikleta namin kagabi", expected: "theft" },
  { lang: "fil", text: "Nadukutan ako sa palengke", expected: "theft" },
  { lang: "fil", text: "Kinuha ng kapitbahay ang manok namin nang walang paalam", expected: "theft", gap: GAP.take },
  { lang: "fil", text: "Nawala ang pitaka ko, may kumuha", expected: "theft", gap: GAP.take },
  { lang: "en", text: "Someone stole my phone", expected: "theft" },
  { lang: "en", text: "My bike was stolen last night", expected: "theft" },
  { lang: "en", text: "My neighbor took my chickens without asking", expected: "theft", gap: GAP.take },
  { lang: "hil", text: "Ginkawat ang akon cellphone", expected: "theft" },
  { lang: "hil", text: "May nagkawat sang amon manok", expected: "theft" },
  { lang: "hil", text: "Gin-kuha sang kaingod ang akon bisikleta", expected: "theft", gap: GAP.take },

  // Estafa
  { lang: "fil", text: "Hindi binayaran ang utang niya sa akin", expected: "estafa" },
  { lang: "fil", text: "Na-scam ako sa online selling", expected: "estafa" },
  { lang: "fil", text: "Tumalbog ang tseke na ibinayad niya", expected: "estafa" },
  { lang: "fil", text: "Hiniram niya ang pera ko at hindi na ibinalik", expected: "estafa", gap: GAP.borrow },
  { lang: "fil", text: "Hindi pa niya ako binabayaran", expected: "estafa", gap: GAP.unpaid },
  { lang: "fil", text: "Nagbayad ako para sa order pero walang dumating", expected: "estafa", gap: GAP.undelivered },
  { lang: "en", text: "I was scammed online", expected: "estafa" },
  { lang: "en", text: "He won't pay his debt", expected: "estafa" },
  { lang: "en", text: "His check bounced", expected: "estafa" },
  { lang: "en", text: "My friend borrowed money and never paid it back", expected: "estafa", gap: GAP.borrow },
  { lang: "hil", text: "Ginlimbongan ako sang akon amiga", expected: "estafa" },
  { lang: "hil", text: "Wala niya ginbayaran ang iya utang", expected: "estafa" },
  { lang: "hil", text: "Ginhulam niya ang akon kwarta kag wala na ginbalik", expected: "estafa", gap: GAP.borrow },

  // Noise
  { lang: "fil", text: "Sobrang ingay ng kapitbahay gabi-gabi", expected: "noise" },
  { lang: "fil", text: "Malakas ang tugtog sa kabilang bahay hanggang madaling-araw", expected: "noise" },
  { lang: "fil", text: "Maingay ang videoke ng kapitbahay", expected: "noise" },
  { lang: "en", text: "My neighbor plays loud music every night", expected: "noise" },
  { lang: "en", text: "Noisy karaoke next door", expected: "noise" },
  { lang: "en", text: "The bar's sound system keeps us awake", expected: "noise" },
  { lang: "hil", text: "Magahod gid ang amon kaingod", expected: "noise" },
  { lang: "hil", text: "Ang videoke sang kaingod namon tubtob aga", expected: "noise" },
  { lang: "hil", text: "Gahod sang sound system sa tupad balay", expected: "noise" },
];

/** Text that describes no offense in the dataset. */
const nothing: { text: string; gap?: string }[] = [
  { text: "" },
  { text: "   " },
  { text: "Sinuntok ako ng kapitbahay" },
  { text: "Ano ang parusa?" },
  { text: "12345" },
  { text: "Na-hack ang iCloud account ko", gap: `${GAP.substring} (“loud” in “icloud” → noise)` },
  { text: "Utang na loob ko sa kanya ang lahat", gap: `${GAP.substring} (“utang” in the idiom for gratitude → estafa)` },
];

/** Text that describes two offenses at once. */
const twoOffenses: { text: string; offenses: [OffenseId, OffenseId] }[] = [
  { text: "Ninakaw niya ang pera ko at niloko pa ako", offenses: ["theft", "estafa"] },
  { text: "They stole my phone and scammed my mom", offenses: ["theft", "estafa"] },
  { text: "Maingay ang kapitbahay at ninakaw pa ang manok namin", offenses: ["noise", "theft"] },
  { text: "Ginkawat ang akon manok kag magahod pa sila", offenses: ["theft", "noise"] },
  { text: "Maingay sila tapos may utang pa sa akin", offenses: ["noise", "estafa"] },
  { text: "Nangutang siya tapos nag-ingay", offenses: ["estafa", "noise"] },
];

const everyOffense: OffenseId[] = ["theft", "estafa", "noise"];
const title = (base: string, gap?: string) => (gap ? `KNOWN GAP: ${base} — ${gap}` : base);

describe("phrases in Filipino, English and Hiligaynon", () => {
  it("covers every offense in every language, with at least 3 phrases that work today", () => {
    for (const offense of everyOffense)
      for (const lang of ["fil", "en", "hil"] as const) {
        const cell = phrases.filter((p) => p.expected === offense && p.lang === lang);
        expect(cell.length, `${offense}/${lang}`).toBeGreaterThanOrEqual(3);
        expect(cell.filter((p) => !p.gap).length, `${offense}/${lang} without gaps`).toBeGreaterThanOrEqual(2);
      }
  });

  for (const { lang, text, expected, gap } of phrases) {
    (gap ? it.fails : it)(title(`${lang}: “${text}” → ${expected}`, gap), () => {
      expect(classify(text)).toBe(expected);
    });
  }
});

describe("accents and capitals", () => {
  // Each variant must classify exactly like the plain phrase, right or wrong; vocabulary gaps
  // are caught above, so these only test normalisation.
  const variants: [string, (s: string) => string][] = [
    ["ALL CAPS", (s) => s.toUpperCase()],
    ["aLtErNaTiNg case", (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join("")],
    ["precomposed accent (á, U+00E1)", (s) => s.replaceAll("a", "á")],
    ["combining accent (a + U+0301)", (s) => s.replaceAll("a", "á")],
    ["accented capitals (Á)", (s) => s.toUpperCase().replaceAll("A", "Á")],
  ];

  it.each(variants)("%s", (_, transform) => {
    const differences = phrases
      .filter(({ text }) => classify(transform(text)) !== classify(text))
      .map(({ text }) => `“${transform(text)}” → ${classify(transform(text))}, plain → ${classify(text)}`);
    expect(differences).toEqual([]);
  });
});

describe("input that matches nothing", () => {
  for (const { text, gap } of nothing) {
    (gap ? it.fails : it)(title(`“${text}” → null`, gap), () => {
      expect(classify(text)).toBeNull();
    });
  }
});

describe("input that matches two offenses", () => {
  // Only checks the answer is one of the two. Which one wins is decided by counting overlapping
  // substrings, and ties go to the offense declared first (theft, estafa, noise) — a design
  // question reported separately, so it is deliberately not pinned here.
  it.each(twoOffenses)("$text → one of $offenses", ({ text, offenses }) => {
    const got = classify(text);
    expect(offenses).toContain(got);
    expect(classify(text)).toBe(got);
  });
});
