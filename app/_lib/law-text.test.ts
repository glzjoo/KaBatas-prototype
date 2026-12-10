import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { displayLawText } from "./law-text";

// The stored chunks, exactly as loaded into Supabase.
type Chunk = { article: string; content: string };
const stored = (file: string, article: string) => {
  const data = JSON.parse(readFileSync(new URL(`../../legal-text/${file}`, import.meta.url), "utf8")) as { chunks: Chunk[] };
  return data.chunks.find((c) => c.article === article)!.content;
};
const QUOTES = /["“”]/g;
const withoutQuotes = (s: string) => s.replace(QUOTES, "");

describe("displayLawText", () => {
  it.each([
    ["ra10951.en.json", "309"],
    ["ra10951.en.json", "315"],
  ])("%s Art. %s: drops RA 10951's enclosing quotation marks and nothing else", (file, article) => {
    const text = stored(file, article);
    const shown = displayLawText(text);
    // The stored text keeps them: every paragraph opens with one, and the last closes the quotation.
    expect(text.split("\n\n").every((p) => p.startsWith('"'))).toBe(true);
    expect(text.endsWith('"')).toBe(true);
    // On screen they are gone, and every other character is the same.
    expect(shown).not.toMatch(QUOTES);
    expect(shown).toBe(withoutQuotes(text));
    expect(shown.split("\n\n")).toHaveLength(text.split("\n\n").length);
  });

  it.each([
    ["rpc.en.json", "308"],
    ["rpc.en.json", "332"],
    ["bp71.en.json", "310"],
  ])("%s Art. %s: text not quoted by an amending Act is shown as stored", (file, article) => {
    const text = stored(file, article);
    expect(displayLawText(text)).toBe(text);
  });

  it("keeps quotation marks inside a paragraph", () => {
    expect(displayLawText('"1. The term "public building" includes it.\n\n"2. Last."')).toBe(
      '1. The term "public building" includes it.\n\n2. Last.',
    );
  });

  it("leaves the text alone when one paragraph does not open with a mark", () => {
    const text = '"1. First.\n\n2. Second."';
    expect(displayLawText(text)).toBe(text);
  });

  it("leaves the text alone when the last mark closes an inner quotation", () => {
    const text = '"The term means "a dwelling"';
    expect(displayLawText(text)).toBe(text);
  });

  it("handles curly marks the same way", () => {
    expect(displayLawText("“1. First.\n\n“2. Second.”")).toBe("1. First.\n\n2. Second.");
  });
});
