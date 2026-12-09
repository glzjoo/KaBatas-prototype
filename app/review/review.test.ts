import { describe, expect, it } from "vitest";
import { formatRange } from "../_lib/assessment/engine";
import { estafaBrackets, sources, theftBrackets } from "../_lib/assessment/offenses";
import { reviewDocHtml } from "./docs";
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

  it("cites RA 10951 for both offenses, and never the 1930 text of Art. 315 for estafa", () => {
    expect(section("theft").sources).toContain(sources.ra10951);
    expect(section("estafa").sources).toEqual([sources.ra10951]);
  });

  it("shows robbery with no rows: nothing is computed, so there is no penalty to review", () => {
    const robbery = section("robbery");
    expect(robbery.status).toBe("not-computed");
    expect(robbery.rows).toEqual([]);
    expect(robbery.ref).toBe("Art. 293");
    expect(robbery.sources).toEqual([sources.rpc_og, sources.ra10951_senate, sources.ra7659, sources.pd767, sources.ra9346]);
    expect(robbery.reviewDoc).toBe("robbery.md");
  });

  it("points each offense at its legal-review document", () => {
    expect(section("theft").reviewDoc).toBe("theft.md");
    expect(section("estafa").reviewDoc).toBe("estafa.md");
  });

  // The repo is private, so the lawyer reads these on the page, not on GitHub.
  it.each(["theft", "estafa", "robbery"] as const)("renders the %s legal-review document as HTML", (id) => {
    const html = reviewDocHtml(section(id).reviewDoc!);
    expect(html).toBeTruthy();
    expect(html).toContain("<table>");
    expect(html).toContain("<h2");
    expect(html).not.toContain("github.com/glzjoo");
  });

  it("returns null for a missing document or a path outside the folder", () => {
    expect(reviewDocHtml("nope.md")).toBeNull();
    expect(reviewDocHtml("../../.env.local")).toBeNull();
  });
});
