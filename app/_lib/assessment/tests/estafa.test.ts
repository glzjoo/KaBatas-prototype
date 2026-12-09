import { describe, expect, it } from "vitest";
import { assess } from "../engine";
import { estafaBrackets, offenses, pruneAnswers, sources, visibleQuestions } from "../offenses";
import type { Answers, Duration, Result } from "../types";
import { assessOrThrow, reachableAnswers } from "./test-utils";

// Independent copy of RA 10951, Sec. 85, never copied from estafaBrackets. Transcribed 23 Nov 2026
// from Lawphil; spot-check against the Senate copy. Durations match those typed in theft.test.ts.

const SOURCE = "https://issuances-library.senate.gov.ph/legislative-issuance/republic-act-no-10951";

type Row = { value: string; clause: string; label: string; over: number; upTo: number; penaltyName: string; min: Duration; max: Duration };

const expected: Row[] = [
  // "4th. By arresto mayor in its medium and maximum periods, if such amount does not exceed
  // Forty thousand pesos (₱40,000)"  → medium starts 2m1d, maximum ends 6m
  {
    value: "le40k",
    clause: "Art. 315, 4th",
    label: "₱40,000 pababa",
    over: 0,
    upTo: 40_000_00,
    penaltyName: "Arresto mayor (medium at maximum)",
    min: { m: 2, d: 1 },
    max: { m: 6 },
  },
  // "3rd. The penalty of arresto mayor in its maximum period to prisión correccional in its
  // minimum period, if such amount is over Forty thousand pesos (₱40,000) but does not exceed
  // One million two hundred thousand pesos (₱1,200,000)."  → AM maximum starts 4m1d, PC minimum ends 2y4m
  {
    value: "40k-1.2m",
    clause: "Art. 315, 3rd",
    label: "higit ₱40,000 hanggang ₱1,200,000",
    over: 40_000_00,
    upTo: 1_200_000_00,
    penaltyName: "Arresto mayor (maximum) hanggang prisión correccional (minimum)",
    min: { m: 4, d: 1 },
    max: { y: 2, m: 4 },
  },
  // "2nd. The penalty of prisión correccional in its minimum and medium periods, if the amount
  // of the fraud is over One million two hundred thousand pesos (₱1,200,000) but does not exceed
  // Two million four hundred thousand pesos (₱2,400,000)."  → PC minimum starts 6m1d, medium ends 4y2m
  {
    value: "1.2m-2.4m",
    clause: "Art. 315, 2nd",
    label: "higit ₱1,200,000 hanggang ₱2,400,000",
    over: 1_200_000_00,
    upTo: 2_400_000_00,
    penaltyName: "Prisión correccional (minimum at medium)",
    min: { m: 6, d: 1 },
    max: { y: 4, m: 2 },
  },
  // "1st. The penalty of prisión correccional in its maximum period to prisión mayor in its
  // minimum period, if the amount of the fraud is over Two million four hundred thousand pesos
  // (₱2,400,000) but does not exceed Four million four hundred thousand pesos (₱4,400,000)"
  // → PC maximum starts 4y2m1d, PM minimum ends 8y
  {
    value: "2.4m-4.4m",
    clause: "Art. 315, 1st",
    label: "higit ₱2,400,000 hanggang ₱4,400,000",
    over: 2_400_000_00,
    upTo: 4_400_000_00,
    penaltyName: "Prisión correccional (maximum) hanggang prisión mayor (minimum)",
    min: { y: 4, m: 2, d: 1 },
    max: { y: 8 },
  },
];

/**
 * Same "1st." paragraph: "…and if such amount exceeds the latter sum, the penalty provided in
 * this paragraph shall be imposed in its maximum period, adding one year for each additional
 * Two million pesos (₱2,000,000); but the total penalty which may be imposed shall not exceed
 * twenty years."
 */
const expectedExcess = { increment: "₱2,000,000", capYears: 20 };

const SENATE_LDR = /^https:\/\/issuances-library\.senate\.gov\.ph\//;

function rows(): Row[] {
  if (expected.length === 0) throw new Error("`expected` is empty: type the Art. 315 rows from RA 10951, Sec. 85.");
  return expected;
}

function excess() {
  if (!expectedExcess.increment || expectedExcess.capYears <= 0)
    throw new Error("`expectedExcess` is empty: type the increment and cap from RA 10951, Sec. 85.");
  return expectedExcess;
}

const upperBound = (label: string) => label.match(/₱[\d,]+$/)![0];

const atMostOneYear = (d: Duration) => {
  const months = (d.y ?? 0) * 12 + (d.m ?? 0);
  return months < 12 || (months === 12 && !d.d);
};

const amountQuestion = offenses.estafa.questions.find((q) => q.id === "amount")!;
const amountChoices = amountQuestion.choices.map((c) => c.value);

const base: Answers = { mode: "trust", demand: "written", sameCity: "no" };

function run(overrides: Record<string, string | undefined> = {}): Result {
  const merged = Object.fromEntries(
    Object.entries({ ...base, ...overrides }).filter((e): e is [string, string] => e[1] !== undefined),
  );
  const answers = pruneAnswers(offenses.estafa, merged);
  const outcome = assess({ offense: "estafa", via: "manual", answers });
  if (!outcome.ok) throw new Error(`Incomplete answers: ${outcome.missing} missing`);
  return outcome.result;
}

const sourceUrls = (r: Result) => r.legalBasis.sources.map((s) => s.url);
const penaltyOf = (r: Result) => ({ name: r.penalty?.name, min: r.penalty?.min, max: r.penalty?.max });

describe("Art. 315 brackets (RA 10951, Sec. 85)", () => {
  it("the independent copy has been typed in, with its Senate source", () => {
    expect(SOURCE).toMatch(SENATE_LDR);
    expect(expected.length).toBeGreaterThan(0);
    expect(expectedExcess.increment).toMatch(/^₱\d{1,3}(,\d{3})*$/);
    expect(expectedExcess.capYears).toBeGreaterThan(0);
  });

  it("matches the statute for every bracket", () => {
    const actual = estafaBrackets.map(({ value, clause, label, over, upTo, penaltyName, min, max }) => ({
      value,
      clause,
      label,
      over,
      upTo,
      penaltyName,
      min,
      max,
    }));
    expect(actual).toEqual(rows());
  });

  it("asks for exactly these amounts, then above the top bracket, then unknown", () => {
    const top = rows()[rows().length - 1];
    expect(amountQuestion.choices.map((c) => c.label.fil)).toEqual([
      ...rows().map((r) => r.label.charAt(0).toUpperCase() + r.label.slice(1)),
      `Higit ${upperBound(top.label)}`,
      "Hindi ko alam",
    ]);
    expect(amountChoices).toEqual([...rows().map((r) => r.value), "gt4.4m", "unknown"]);
  });

  it("only brackets with a maximum of 1 year or less can go to the barangay", () => {
    const eligible = rows()
      .filter((r) => atMostOneYear(r.max))
      .map((r) => r.value);
    expect(estafaBrackets.filter((b) => b.barangayEligible).map((b) => b.value)).toEqual(eligible);
  });
});

const SAME_CITY_FACT = "Kung nakatira kayo sa iisang lungsod o bayan";
const asked = (answers: Answers) => visibleQuestions(offenses.estafa, answers).map((q) => q.id);
const missingFacts = (r: Result) => r.uncertainty.missing.map((m) => m.fact);

describe("loan: a civil matter, not estafa (Constitution, Art. III, Sec. 20)", () => {
  it("doesn't ask the amount, and gives the civil result with no penalty", () => {
    expect(asked({ mode: "loan" })).toEqual(["mode", "demand", "sameCity"]);
    const r = run({ mode: "loan" });
    expect(r.status).toBe("civil");
    expect(r.ruleId).toBe("estafa.civil.loan");
    expect(r.headline).toBe("Maaaring sibil na usapin lang");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toBeUndefined();
    expect(sourceUrls(r)).toContain(sources.constitution.url);
  });

  it("goes to the barangay exactly when both live in the same city", () => {
    for (const sameCity of ["yes", "no", "unknown"]) {
      const r = run({ mode: "loan", sameCity });
      expect(r.barangay, sameCity).toBe(sameCity === "yes");
      expect(sourceUrls(r).includes(sources.lgc.url)).toBe(sameCity === "yes");
    }
  });

  it("lists an unknown same city as missing, without changing the result", () => {
    const unknown = run({ mode: "loan", sameCity: "unknown" });
    const no = run({ mode: "loan", sameCity: "no" });
    expect(missingFacts(unknown)).toEqual([SAME_CITY_FACT]);
    expect(missingFacts(no)).toEqual([]);
    expect(unknown.headline).toBe(no.headline);
    expect(unknown.explain).toEqual(no.explain);
  });

  it("acknowledges a written demand in the next steps", () => {
    expect(run({ mode: "loan", demand: "written" }).nextSteps[0].detail).toContain("Naisagawa mo na ito");
    expect(run({ mode: "loan", demand: "none" }).nextSteps[0].detail).not.toContain("Naisagawa mo na ito");
  });
});

describe("same city is asked only where it can change the result", () => {
  it("for a loan, or an amount that can go to the barangay; never for a check", () => {
    expect(asked({ mode: "check" })).toEqual(["mode", "demand"]);
    for (const mode of ["trust", "deceit"]) {
      for (const row of rows()) {
        expect(asked({ mode, amount: row.value }).includes("sameCity"), `${mode}, ${row.value}`).toBe(atMostOneYear(row.max));
      }
      for (const amount of ["gt4.4m", "unknown"]) expect(asked({ mode, amount })).not.toContain("sameCity");
    }
  });

  it("an unknown same city on an eligible amount is listed as missing; the result is still Estafa", () => {
    const row = rows().find((r) => atMostOneYear(r.max))!;
    const r = run({ mode: "trust", amount: row.value, sameCity: "unknown" });
    expect(missingFacts(r)).toEqual([SAME_CITY_FACT]);
    expect(r.headline).toBe("Maaaring Estafa");
    expect(r.status).toBe("penalty");
    expect(r.barangay).toBe(false);
  });
});

describe("review items (interpretations no lawyer has confirmed)", () => {
  const review = (r: Result) => r.uncertainty.review.join(" ");

  it("trust cites par. 1(b) and the untested material/juridical split; deceit cites par. 2(a)", () => {
    const amount = rows()[0].value;
    expect(review(run({ mode: "trust", amount }))).toContain("par. 1(b)");
    expect(review(run({ mode: "trust", amount }))).toContain("pangasiwaan");
    expect(review(run({ mode: "deceit", amount }))).toContain("par. 2(a)");
    for (const mode of ["trust", "deceit"]) expect(review(run({ mode, amount }))).toContain("paniningil");
  });

  it("every path lists at least one item", () => {
    const paths = [
      run({ mode: "loan" }),
      run({ mode: "check" }),
      run({ mode: "trust", amount: "unknown" }),
      run({ mode: "deceit", amount: "gt4.4m" }),
    ];
    for (const r of paths) expect(r.uncertainty.review.length, r.ruleId).toBeGreaterThan(0);
    expect(review(paths[0])).toContain("sibil");
    expect(review(paths[1])).toContain("BP 22");
    expect(review(paths[2])).toContain("hindi napatunayan ang halaga");
    expect(review(paths[3])).toContain("₱4,400,000");
  });
});

describe.each([
  { mode: "trust", paragraph: "par. 1(b)" },
  { mode: "deceit", paragraph: "par. 2(a)" },
])("$mode → Art. 315, $paragraph", ({ mode, paragraph }) => {
  it("gives the statutory range of the typed row for every amount", () => {
    for (const row of rows()) {
      const r = run({ mode, amount: row.value });
      expect(r.status, row.value).toBe("penalty");
      expect(r.ruleId).toBe(estafaBrackets.find((b) => b.value === row.value)?.ruleId);
      expect(penaltyOf(r)).toEqual({ name: row.penaltyName, min: row.min, max: row.max });
      expect(r.provision).toContain(paragraph);
      expect(r.provision).toContain(row.clause);
      expect(r.legalBasis.amendment).toContain("RA 10951");
      expect(sourceUrls(r)).toContain(sources.ra10951.url);
      expect(sourceUrls(r)).not.toContain(sources.rpc.url);
    }
  });

  it("an unknown amount shows every range and records the amount as missing", () => {
    const r = run({ mode, amount: "unknown" });
    expect(r.status).toBe("table");
    expect(r.ruleId).toBe("estafa.art315.table");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toEqual(rows().map(({ label, penaltyName, min, max }) => ({ label, penaltyName, min, max })));
    expect(r.uncertainty.missing.map((m) => m.fact)).toEqual(["Halagang sangkot"]);
    expect(r.provision).toContain(paragraph);
  });

  it("above the top bracket is recognised but the increment is not calculated", () => {
    const top = rows()[rows().length - 1];
    const { increment, capYears } = excess();
    const r = run({ mode, amount: "gt4.4m", sameCity: "yes" });
    expect(r.status).toBe("unsupported");
    expect(r.ruleId).toBe("estafa.art315.1st.excess");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toBeUndefined();
    expect(r.barangay).toBe(false);
    expect(r.legalBasis.article).toContain(top.clause);
    expect(r.uncertainty.unsupported.join(" ")).toContain(increment);
    expect(r.uncertainty.unsupported.join(" ")).toContain(upperBound(top.label));
    expect(r.statusNote).toContain(increment);
    expect(r.statusNote).toContain(`${capYears} taon`);
  });
});

describe("bounced check", () => {
  it("is not asked the amount and gets no penalty (BP 22 / Art. 315, par. 2(d) not in the dataset)", () => {
    expect(visibleQuestions(offenses.estafa, { mode: "check" }).map((q) => q.id)).not.toContain("amount");
    const r = run({ mode: "check", sameCity: "yes" });
    expect(r.status).toBe("out-of-scope");
    expect(r.ruleId).toBe("estafa.redirect.check");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toBeUndefined();
    expect(r.barangay).toBe(false);
    expect(r.provision).toContain("BP 22");
    expect(r.provision).toContain("par. 2(d)");
  });
});

describe("barangay (RA 7160, Sec. 408)", () => {
  it("only an eligible amount with both parties in the same city goes to the barangay first", () => {
    for (const mode of ["trust", "deceit"]) {
      for (const row of rows()) {
        for (const sameCity of ["yes", "no", "unknown"]) {
          const r = run({ mode, amount: row.value, sameCity });
          const barangay = atMostOneYear(row.max) && sameCity === "yes";
          const where = `${mode}, ${row.value}, ${sameCity}`;
          expect(r.barangay, where).toBe(barangay);
          expect(r.nextSteps[0].title === "Dumulog muna sa barangay", where).toBe(barangay);
          expect(sourceUrls(r).includes(sources.lgc.url), where).toBe(barangay);
        }
      }
    }
  });
});

describe("demand", () => {
  it("never changes the penalty range", () => {
    for (const row of rows()) {
      const ranges = ["written", "verbal", "none"].map((demand) => penaltyOf(run({ amount: row.value, demand })));
      expect(ranges[1]).toEqual(ranges[0]);
      expect(ranges[2]).toEqual(ranges[0]);
    }
  });
});

describe("sources for Art. 315", () => {
  // Lawphil's Act 3815 page still shows the pre-2017 Art. 315 amounts, so every result that cites
  // Art. 315 links RA 10951 (which re-enacts the whole article) and never that page.
  it("every estafa result, and theft's redirects to Art. 315, cite RA 10951 and not the 1930 text", () => {
    const results = [
      ...reachableAnswers(offenses.estafa).map((answers) => assessOrThrow("estafa", answers)),
      ...reachableAnswers(offenses.theft)
        .map((answers) => assessOrThrow("theft", answers))
        .filter((r) => r.ruleId === "theft.redirect.estafa" || r.ruleId === "theft.redirect.loan"),
    ];
    expect(results.some((r) => r.ruleId.startsWith("theft."))).toBe(true);
    for (const r of results) {
      expect(sourceUrls(r), r.ruleId).not.toContain(sources.rpc.url);
      // The loan result rests on the Constitution (no imprisonment for debt), not on Art. 315.
      if (!r.legalBasis.article.includes("Art. 315")) continue;
      expect(sourceUrls(r), r.ruleId).toContain(sources.ra10951.url);
      expect(r.legalBasis.amendment, r.ruleId).toBe("RA 10951 (2017), Sec. 85");
    }
    expect(results.filter((r) => r.legalBasis.article.includes("Art. 315")).length).toBeGreaterThan(0);
    // Assesses every theft path (about 54,000), like the invariant walks.
  }, 60_000);
});

describe("answers", () => {
  it("refuses to assess until every asked question is answered", () => {
    const outcome = assess({ offense: "estafa", via: "manual", answers: { mode: "trust" } });
    expect(outcome).toEqual({ ok: false, missing: expect.any(Number) });
  });

  it("drops values that aren't real choices (e.g. tampered URLs or old links)", () => {
    const pruned = pruneAnswers(offenses.estafa, { ...base, amount: "lots" });
    expect(pruned.amount).toBeUndefined();
  });

  it("is deterministic", () => {
    const amount = amountChoices[0];
    expect(run({ mode: "deceit", amount })).toEqual(run({ mode: "deceit", amount }));
  });
});
