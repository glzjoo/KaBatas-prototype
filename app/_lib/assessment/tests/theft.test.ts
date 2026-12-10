import { describe, expect, it } from "vitest";
import { assess } from "../engine";
import { offenses, pruneAnswers, theftBrackets, visibleQuestions } from "../offenses";
import type { Answers, Result } from "../types";

const base: Answers = {
  owner: "mine",
  consent: "no",
  manner: "stealth",
  kind: "ordinary",
  offender: "stranger",
  trusted: "no", // only asked for an acquaintance or a relative
  occasion: "no",
  value: "5k-20k",
};

function run(overrides: Record<string, string | undefined> = {}): Result {
  const merged = Object.fromEntries(
    Object.entries({ ...base, ...overrides }).filter((e): e is [string, string] => e[1] !== undefined),
  );
  const answers = pruneAnswers(offenses.theft, merged);
  const outcome = assess({ offense: "theft", via: "manual", answers });
  if (!outcome.ok) throw new Error(`Incomplete answers: ${outcome.missing} missing`);
  return outcome.result;
}

const articles = (r: Result) => `${r.provision} | ${r.legalBasis.article}`;
const sourceUrls = (r: Result) => r.legalBasis.sources.map((s) => s.url);

describe("Art. 309 brackets (RA 10951, Sec. 81)", () => {
  // Independent copy of RA 10951 (Lawphil); durations per Arts. 27 and 76. Never copied from theftBrackets.
  const expected = [
    { value: "le500", clause: "Art. 309, par. 6", over: 0, upTo: 500_00, min: { m: 1, d: 1 }, max: { m: 4 } },
    { value: "500-5k", clause: "Art. 309, par. 5", over: 500_00, upTo: 5_000_00, min: { m: 1, d: 1 }, max: { m: 6 } },
    { value: "5k-20k", clause: "Art. 309, par. 4", over: 5_000_00, upTo: 20_000_00, min: { m: 2, d: 1 }, max: { y: 2, m: 4 } },
    { value: "20k-600k", clause: "Art. 309, par. 3", over: 20_000_00, upTo: 600_000_00, min: { m: 6, d: 1 }, max: { y: 4, m: 2 } },
    { value: "600k-1.2m", clause: "Art. 309, par. 2", over: 600_000_00, upTo: 1_200_000_00, min: { y: 2, m: 4, d: 1 }, max: { y: 6 } },
    { value: "1.2m-2.2m", clause: "Art. 309, par. 1", over: 1_200_000_00, upTo: 2_200_000_00, min: { y: 6, d: 1 }, max: { y: 10 } },
  ];

  it("matches the statute for every bracket", () => {
    expect(theftBrackets.map(({ value, clause, over, upTo, min, max }) => ({ value, clause, over, upTo, min, max }))).toEqual(expected);
  });

  it("only brackets with a maximum of 1 year or less can go to the barangay", () => {
    expect(theftBrackets.filter((b) => b.barangayEligible).map((b) => b.value)).toEqual(["le500", "500-5k"]);
  });
});

describe("simple theft", () => {
  it("gives the single Art. 309 range for a definite value, with nothing uncertain", () => {
    const r = run();
    expect(r.status).toBe("penalty");
    expect(r.ruleId).toBe("theft.art309.p4");
    expect(r.headline).toBe("Maaaring pagnanakaw");
    expect(r.penalty).toMatchObject({ min: { m: 2, d: 1 }, max: { y: 2, m: 4 } });
    expect(r.uncertainty).toEqual({ missing: [], unsupported: [], review: [] });
    expect(articles(r)).toContain("Art. 309, par. 4");
  });

  it("cites Art. 308 and RA 10951, and never Art. 310", () => {
    const r = run();
    expect(r.legalBasis.article).toContain("Art. 308");
    expect(r.legalBasis.amendment).toContain("RA 10951");
    expect(articles(r)).not.toContain("Art. 310");
    expect(r.status).not.toBe("unsupported");
  });

  it("treats unreturned found property as only possible theft, conditional on intent to gain", () => {
    const r = run({ manner: "found" });
    expect(r.status).toBe("penalty");
    expect(r.conditions.join(" ")).toContain("maaaring pagnanakaw (Art. 308, ikalawang talata");
    expect(r.conditions.join(" ")).not.toContain("Napulot at hindi isinauli → pagnanakaw");
    expect(r.uncertainty.missing.map((m) => m.fact).join(" ")).toContain("pakinabangan");
    expect(r.uncertainty.review.join(" ")).toContain("Napulot na gamit");
  });

  it("keeps force used outside a building as theft (People v. Jaranilla)", () => {
    const r = run({ manner: "force", forcePlace: "outside" });
    expect(r.status).toBe("penalty");
    expect(sourceUrls(r).some((u) => u.includes("gr_l_28547"))).toBe(true);
  });

  it("flags the lighter Art. 309 par. 7–8 penalties as not considered for small values", () => {
    const r = run({ value: "le500" });
    expect(r.uncertainty.unsupported.join(" ")).toContain("par. 7–8");
  });

  it("is deterministic", () => {
    expect(run({ value: "20k-600k" })).toEqual(run({ value: "20k-600k" }));
  });

  it("an unknown same city is listed as missing, but the theft itself stays definite", () => {
    const r = run({ offender: "acquaintance", value: "le500", sameCity: "unknown" });
    expect(r.status).toBe("penalty");
    expect(r.headline).toBe("Maaaring pagnanakaw");
    expect(r.explain.fil).not.toContain("Kondisyonal");
    expect(r.barangay).toBe(false);
    expect(r.uncertainty.missing.map((m) => m.fact)).toEqual(["Kung nakatira kayo sa iisang lungsod o bayan"]);
    expect(run({ offender: "acquaintance", value: "le500", sameCity: "yes" }).barangay).toBe(true);
  });
});

describe("possible qualified theft (Art. 310)", () => {
  it("domestic-servant status alone qualifies the theft, without asking about trust", () => {
    const answers = { ...base, offender: "servant" };
    const asked = visibleQuestions(offenses.theft, answers).map((q) => q.id);
    expect(asked).not.toContain("trustAccess");

    const r = run({ offender: "servant" });
    expect(r.status).toBe("unsupported");
    expect(r.ruleId).toBe("theft.art310.qualified");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toBeUndefined();
    expect(r.uncertainty.unsupported.join(" ")).toContain("dalawang antas");
  });

  it("links the Art. 309 base bracket and Art. 310, with both statutes as sources", () => {
    const r = run({ offender: "servant", value: "20k-600k" });
    expect(r.legalBasis.article).toContain("Art. 309, par. 3");
    expect(r.legalBasis.article).toContain("Art. 310");
    expect(r.conditions.join(" ")).toContain("Art. 309, par. 3: Prisión correccional (minimum at medium)");
    expect(sourceUrls(r)).toEqual(expect.arrayContaining([expect.stringContaining("ra_10951"), expect.stringContaining("bp_71")]));
  });

  it("an employee who had access through their job is only a possible Art. 310 case", () => {
    const r = run({ offender: "employee", trustAccess: "yes" });
    expect(r.status).toBe("unsupported");
    expect(r.ruleId).toBe("theft.art310.possible");
    expect(r.headline).toBe("Maaaring Qualified Theft");
    expect(r.conditions.join(" ")).toContain("simpleng pagnanakaw");
    expect(r.uncertainty.review.join(" ")).toContain("Viray");
  });

  it("property-based and occasion-based circumstances qualify on their own", () => {
    for (const overrides of [{ kind: "mail" }, { kind: "coconut" }, { kind: "fish" }, { occasion: "yes" }]) {
      expect(run(overrides).ruleId).toBe("theft.art310.qualified");
    }
  });

  it("property held only for the owner (material possession) is theft, possibly qualified, not estafa", () => {
    const r = run({ consent: "entrusted", possession: "material", manner: undefined, offender: "employee" });
    expect(r.ruleId).toBe("theft.art310.possible");
    expect(sourceUrls(r).some((u) => u.includes("gr_109595"))).toBe(true);
  });
});

describe("ambiguous trust relationships", () => {
  it("an employee without access is simple theft, not qualified (Viray v. People)", () => {
    const r = run({ offender: "employee", trustAccess: "no" });
    expect(r.status).toBe("penalty");
    expect(r.uncertainty.missing).toEqual([]);
    expect(r.conditions.join(" ")).toContain("hindi grave abuse of confidence");
  });

  it("an unsure trust answer never establishes Art. 310; the result is conditional", () => {
    const r = run({ offender: "entrusted", trustAccess: "unsure" });
    expect(r.status).toBe("penalty");
    expect(r.ruleId).toBe("theft.art309.p4");
    expect(r.headline).toBe("Maaaring pagnanakaw");
    expect(r.uncertainty.missing.map((m) => m.fact)).toContain("Kung dahil sa tiwala nila nahawakan ang gamit");
    expect(r.explain.fil).toContain("Kondisyonal");
  });

  it("an unsure calamity answer is a missing fact, not a qualifier", () => {
    const r = run({ occasion: "unsure" });
    expect(r.status).toBe("penalty");
    expect(r.uncertainty.missing).toHaveLength(1);
  });

  it("an unsure purpose of entrusting keeps theft vs. estafa open", () => {
    const r = run({ consent: "entrusted", possession: "unsure", manner: undefined, offender: "acquaintance" });
    expect(r.status).toBe("penalty");
    expect(r.uncertainty.missing.map((m) => m.fact)).toContain("Para saan ipinagkatiwala ang gamit");
  });

  it("siblings: exempt only when living together; unsure is conditional", () => {
    expect(run({ offender: "sibling", livingTogether: "yes" }).status).toBe("exempt");
    expect(run({ offender: "sibling", livingTogether: "no" }).status).toBe("penalty");
    const unsure = run({ offender: "sibling", livingTogether: "unsure" });
    expect(unsure.status).toBe("penalty");
    expect(unsure.uncertainty.missing.map((m) => m.fact)).toContain("Kung magkasama kayong nakatira");
  });

  it("other relatives are not covered by Art. 332", () => {
    expect(run({ offender: "relative" }).status).toBe("penalty");
  });

  it("asks whether an acquaintance or relative is trusted, and nobody else", () => {
    const asked = (offender: string) =>
      visibleQuestions(offenses.theft, { ...base, offender }).some((q) => q.id === "trusted");
    expect(asked("acquaintance")).toBe(true);
    expect(asked("relative")).toBe(true);
    for (const o of ["stranger", "servant", "employee", "entrusted", "familyDirect", "sibling"]) expect(asked(o), o).toBe(false);
  });

  it("a trusted acquaintance who had access because of that trust may be qualified theft; the penalty is not computed", () => {
    const r = run({ offender: "acquaintance", trusted: "yes", trustAccess: "yes" });
    expect(r.status).toBe("unsupported");
    expect(r.ruleId).toBe("theft.art310.possible");
    expect(r.headline).toBe("Maaaring Qualified Theft");
    expect(r.penalty).toBeUndefined();
    expect(r.uncertainty.review.join(" ")).toContain("Viray v. People");
  });

  it("trust without access, or no trust, stays ordinary theft", () => {
    expect(run({ offender: "relative", trusted: "yes", trustAccess: "no" }).status).toBe("penalty");
    const notTrusted = run({ offender: "acquaintance", trusted: "no" });
    expect(notTrusted.status).toBe("penalty");
    expect(visibleQuestions(offenses.theft, { ...base, offender: "acquaintance", trusted: "no" }).some((q) => q.id === "trustAccess")).toBe(false);
  });

  it("an unsure trust answer is a missing fact, not proof of trust", () => {
    const r = run({ offender: "acquaintance", trusted: "unsure" });
    expect(r.status).toBe("penalty");
    expect(r.uncertainty.missing.map((m) => m.fact)).toContain("Kung pinagkakatiwalaan mo ang taong kumuha");
  });
});

describe("missing property values", () => {
  it("shows every Art. 309 range and records the value as missing", () => {
    const r = run({ value: "unknown" });
    expect(r.status).toBe("table");
    expect(r.table).toHaveLength(theftBrackets.length);
    expect(r.uncertainty.missing.map((m) => m.fact)).toEqual(["Halaga ng nakuha"]);
    expect(r.uncertainty.missing[0].effect).toContain("Art. 309, par. 6");
    expect(sourceUrls(r).some((u) => u.includes("gr_158182"))).toBe(true);
  });

  it("an unknown value with a qualifier shows no numbers and no guessed base bracket", () => {
    const r = run({ offender: "servant", value: "unknown" });
    expect(r.status).toBe("unsupported");
    expect(r.penalty).toBeUndefined();
    expect(r.conditions.join(" ")).toContain("hindi pa matukoy dahil hindi alam ang halaga");
    expect(r.headline).toBe("Maaaring Qualified Theft");
  });

  it("values above ₱2.2M are recognised but the increment is not calculated", () => {
    const r = run({ value: "gt2.2m" });
    expect(r.status).toBe("unsupported");
    expect(r.penalty).toBeUndefined();
    expect(r.uncertainty.unsupported.join(" ")).toContain("₱1,000,000");
  });
});

describe("facts that make it a different offense", () => {
  it("violence or intimidation → robbery", () => {
    expect(run({ manner: "violence" }).ruleId).toBe("theft.redirect.robbery.violence");
    // Says robbery may apply, never that it is robbery (lawyer's feedback, 5 Dec).
    for (const r of [run({ manner: "violence" }), run({ manner: "force", forcePlace: "entry" })]) {
      expect(r.explain.fil).toMatch(/maaaring Robbery/);
      expect(r.explain.en).toMatch(/may be robbery/);
      expect(r.explain.hil).toMatch(/mahimo nga Robbery/);
      expect(r.conditions.join(" ")).not.toMatch(/→ Robbery/);
      expect(r.statusNote).not.toMatch(/datos/);
    }
  });

  it("force to enter a building, or on a locked receptacle inside → robbery (Arts. 299, 302)", () => {
    expect(run({ manner: "force", forcePlace: "entry" }).ruleId).toBe("theft.redirect.robbery.force");
    expect(run({ manner: "force", forcePlace: "inside" }).ruleId).toBe("theft.redirect.robbery.force");
  });

  it("unsure where force was used → conditional theft, not robbery", () => {
    const r = run({ manner: "force", forcePlace: "unsure" });
    expect(r.status).toBe("penalty");
    expect(r.uncertainty.missing.map((m) => m.fact)).toContain("Kung pumasok sila sa bahay o gusali");
  });

  it("motor vehicle → carnapping (RA 10883); large cattle → PD 533", () => {
    expect(run({ kind: "vehicle" }).ruleId).toBe("theft.redirect.carnapping");
    expect(run({ kind: "cattle" }).ruleId).toBe("theft.redirect.cattle");
  });

  it("property handed over to manage (juridical possession) → estafa; a loan → civil or estafa", () => {
    expect(run({ consent: "entrusted", possession: "juridical" }).ruleId).toBe("theft.redirect.estafa");
    expect(run({ consent: "entrusted", possession: "loan" }).ruleId).toBe("theft.redirect.loan");
  });

  it("close family → Art. 332 exemption", () => {
    expect(run({ offender: "familyDirect" }).status).toBe("exempt");
  });
});

describe("unconfirmed elements of Art. 308", () => {
  it("unsure ownership or consent never establishes theft outright", () => {
    for (const overrides of [{ owner: "unsure" }, { consent: "unsure" }, { manner: "unsure" }]) {
      const r = run(overrides);
      expect(r.headline).toBe("Maaaring pagnanakaw");
      expect(r.uncertainty.missing.length).toBeGreaterThan(0);
    }
  });

  it("a claim of right by the taker is conditional and flagged for lawyer review", () => {
    const r = run({ owner: "shared" });
    expect(r.uncertainty.missing.map((m) => m.fact)).toContain("Kung naniniwala ang kumuha na kanya ang gamit");
    expect(r.uncertainty.review.join(" ")).toContain("Pit-og");
  });
});

describe("answers", () => {
  it("refuses to assess until every asked question is answered", () => {
    const outcome = assess({ offense: "theft", via: "manual", answers: { owner: "mine", consent: "no" } });
    expect(outcome).toEqual({ ok: false, missing: expect.any(Number) });
  });

  it("drops values that aren't real choices (e.g. tampered URLs or old links)", () => {
    const pruned = pruneAnswers(offenses.theft, { ...base, offender: "trusted" });
    expect(pruned.offender).toBeUndefined();
  });

  it("explanations exist in all three languages without stray spacing", () => {
    for (const overrides of [{}, { offender: "servant" }, { value: "unknown" }, { offender: "employee", trustAccess: "yes" }]) {
      const r = run(overrides);
      for (const text of Object.values(r.explain)) {
        expect(text.length).toBeGreaterThan(40);
        expect(text).not.toMatch(/\s{2,}|undefined/);
      }
    }
  });
});
