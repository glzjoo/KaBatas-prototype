import { describe, expect, it } from "vitest";
import { formatRange } from "../_lib/assessment/engine";
import { estafaBrackets, sources, theftBrackets } from "../_lib/assessment/offenses";
import { MIN_PASSPHRASE_LENGTH, passphraseMatches } from "./passphrase";
import { reviewSheet } from "./sheet";

describe("passphraseMatches", () => {
  const secret = "correct-horse-battery";

  it("accepts only the exact passphrase", () => {
    expect(passphraseMatches(secret, secret)).toBe(true);
    expect(passphraseMatches(`${secret} `, secret)).toBe(false);
    expect(passphraseMatches("wrong", secret)).toBe(false);
    expect(passphraseMatches("", secret)).toBe(false);
    expect(passphraseMatches(undefined, secret)).toBe(false);
    expect(passphraseMatches(["x"], secret)).toBe(false);
  });

  it("keeps the page closed when no passphrase, or a short one, is configured", () => {
    expect(passphraseMatches("anything", undefined)).toBe(false);
    expect(passphraseMatches("", "")).toBe(false);
    const short = "x".repeat(MIN_PASSPHRASE_LENGTH - 1);
    expect(passphraseMatches(short, short)).toBe(false);
  });
});

describe("reviewSheet", () => {
  const sheet = reviewSheet();
  const section = (id: string) => sheet.find((s) => s.id === id)!;

  it("shows every theft and estafa bracket exactly as offenses.ts holds it", () => {
    for (const [id, brackets] of [["theft", theftBrackets], ["estafa", estafaBrackets]] as const) {
      expect(section(id).status).toBe("brackets");
      expect(section(id).rows).toEqual(
        brackets.map((b) => ({
          value: b.value,
          label: b.label,
          clause: b.clause,
          penaltyName: b.penaltyName,
          durationEn: formatRange(b.min, b.max, "en"),
          durationFil: formatRange(b.min, b.max, "fil"),
          barangayEligible: b.barangayEligible,
        })),
      );
    }
  });

  it("shows noise as pending data, with no penalty rows", () => {
    expect(section("noise").status).toBe("pending-data");
    expect(section("noise").rows).toEqual([]);
  });

  it("cites RA 10951 for both offenses, and never the 1930 text of Art. 315 for estafa", () => {
    expect(section("theft").sources).toContain(sources.ra10951);
    expect(section("estafa").sources).toEqual([sources.ra10951]);
  });

  it("links each offense's legal-review document", () => {
    expect(section("theft").reviewDoc).toMatch(/docs\/legal-review\/theft\.md$/);
    expect(section("estafa").reviewDoc).toMatch(/docs\/legal-review\/estafa\.md$/);
  });
});
