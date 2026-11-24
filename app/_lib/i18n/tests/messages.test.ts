import { describe, expect, it } from "vitest";
import { classify } from "../../assessment/classify";
import type { OffenseId } from "../../assessment/types";
import { DEFAULT_LANG, formatDate, isLang, langs, messages } from "../messages";
import { languageScript } from "../script";

// Every string leaf, as [path, value]. Functions are called with sample numbers.
function leaves(v: unknown, path = ""): [string, string][] {
  if (typeof v === "string") return [[path, v]];
  if (typeof v === "function") return [[path, String(v(1, 2))]];
  if (Array.isArray(v)) return v.flatMap((x, i) => leaves(x, `${path}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => leaves(x, path ? `${path}.${k}` : k));
  return [];
}

describe("messages", () => {
  it.each(langs)("%s has every key filled", (lang) => {
    const keys = leaves(messages[DEFAULT_LANG]).map(([p]) => p);
    const own = leaves(messages[lang]);
    expect(own.map(([p]) => p)).toEqual(keys);
    for (const [path, value] of own) expect(value.trim(), `${lang}.${path}`).not.toBe("");
  });

  // The example cards send their text to the classifier; the offline fallback must still match it.
  it.each(langs)("%s example cards classify to their offense", (lang) => {
    for (const [id, card] of Object.entries(messages[lang].home.exampleCards)) {
      expect(classify(card.text), `${lang}: ${card.text}`).toBe(id as OffenseId);
    }
  });

  it("formats dates without Intl", () => {
    expect(formatDate("2026-11-18", "fil")).toBe("Nob 18, 2026");
    expect(formatDate("2026-11-18", "en")).toBe("Nov 18, 2026");
  });

  it("recognises only the three languages", () => {
    expect(langs.every(isLang)).toBe(true);
    expect(isLang("tl")).toBe(false);
    expect(isLang(null)).toBe(false);
  });

  it("the pre-paint script is valid JavaScript", () => {
    expect(() => new Function(languageScript)).not.toThrow();
  });
});
