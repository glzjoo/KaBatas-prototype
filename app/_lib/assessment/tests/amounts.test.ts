import { describe, expect, it } from "vitest";
import { bracketForAmount, estafaBrackets, theftBrackets } from "../offenses";
import type { Bracket } from "../types";

// Boundaries from the statute's own words: "over X" starts the bracket, "does not exceed Y" ends
// it. Amounts are whole centavos and are never rounded. Theft: RA 10951, Sec. 81 (Art. 309).
// Estafa: RA 10951, Sec. 85 (Art. 315).

const peso = (n: number) => n * 100;
const pick = (brackets: Bracket[], centavos: number) => bracketForAmount(brackets, centavos)?.value;

describe("theft amounts", () => {
  it.each([
    [1, "le500"],
    [peso(500), "le500"],
    [peso(500) + 1, "500-5k"], // ₱500.01
    [peso(500) + 50, "500-5k"], // ₱500.50, which "₱501 – ₱5,000" used to leave out
    [peso(5_000), "500-5k"],
    [peso(5_000) + 1, "5k-20k"],
    [peso(20_000), "5k-20k"],
    [peso(20_000) + 1, "20k-600k"],
    [peso(600_000), "20k-600k"],
    [peso(600_000) + 1, "600k-1.2m"],
    [peso(1_200_000), "600k-1.2m"],
    [peso(1_200_000) + 1, "1.2m-2.2m"],
    [peso(2_200_000), "1.2m-2.2m"],
  ])("%i centavos → %s", (centavos, value) => {
    expect(pick(theftBrackets, centavos)).toBe(value);
  });

  it("has no bracket above ₱2,200,000; that amount is not computed", () => {
    expect(pick(theftBrackets, peso(2_200_000) + 1)).toBeUndefined();
  });
});

describe("estafa amounts", () => {
  it.each([
    [1, "le40k"],
    [peso(40_000), "le40k"],
    [peso(40_000) + 1, "40k-1.2m"],
    [peso(1_200_000), "40k-1.2m"],
    [peso(1_200_000) + 1, "1.2m-2.4m"],
    [peso(2_400_000), "1.2m-2.4m"],
    [peso(2_400_000) + 1, "2.4m-4.4m"],
    [peso(4_400_000), "2.4m-4.4m"],
  ])("%i centavos → %s", (centavos, value) => {
    expect(pick(estafaBrackets, centavos)).toBe(value);
  });

  it("has no bracket above ₱4,400,000; that amount is not computed", () => {
    expect(pick(estafaBrackets, peso(4_400_000) + 1)).toBeUndefined();
  });
});

describe("bracket bounds", () => {
  it.each([
    ["theft", theftBrackets],
    ["estafa", estafaBrackets],
  ] as const)("%s brackets leave no gap and no overlap", (_, brackets) => {
    const sorted = [...brackets].sort((a, b) => a.over - b.over);
    expect(sorted[0].over).toBe(0);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i].over).toBe(sorted[i - 1].upTo);
    for (const b of brackets) {
      expect(Number.isSafeInteger(b.over) && Number.isSafeInteger(b.upTo)).toBe(true);
      expect(b.upTo).toBeGreaterThan(b.over);
    }
  });

  it.each([...theftBrackets, ...estafaBrackets])("$value: the label names the same amounts as its bounds", (b) => {
    const pesos = (c: number) => `₱${(c / 100).toLocaleString("en-US")}`;
    const amounts = b.label.match(/₱[\d,]+/g);
    expect(amounts).toEqual(b.over === 0 ? [pesos(b.upTo)] : [pesos(b.over), pesos(b.upTo)]);
  });

  it("refuses fractions of a centavo and negative amounts instead of rounding", () => {
    expect(() => bracketForAmount(theftBrackets, 50000.5)).toThrow(RangeError);
    expect(() => bracketForAmount(theftBrackets, -1)).toThrow(RangeError);
  });
});
