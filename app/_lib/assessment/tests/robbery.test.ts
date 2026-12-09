import { describe, expect, it } from "vitest";
import { assess } from "../engine";
import { offenses, pruneAnswers, sources, visibleQuestions } from "../offenses";
import type { Answers, Result } from "../types";
import { allStrings, assessOrThrow } from "./test-utils";

// Robbery is facts and referral only (Chloe's research pack, decided Dec 7): no penalty, no table,
// and article and paragraph numbers only from the pack. The cases below are the pack's own fact
// patterns (section 4); they test question coverage, not findings that a crime occurred.

const run = (answers: Answers): Result => assessOrThrow("robbery", answers);
const conditionsText = (r: Result) => r.conditions.join(" | ");
const missingFacts = (r: Result) => r.uncertainty.missing.map((m) => m.fact);

describe("pack example 1: taking after a threat", () => {
  // “A person approached the complainant, pointed a knife toward them, said ‘Give me your phone,’ and took the phone after the complainant handed it over.”
  const threat: Answers = {
    harm: "no",
    owner: "mine",
    consent: "no",
    manner: "violence",
    hurt: "no",
    threat: "yes",
    weapon: "yes",
    timing: "during",
  };

  it("says Maaaring Robbery, cites Arts. 293 and 294, and computes nothing", () => {
    const r = run(threat);
    expect(r.ruleId).toBe("robbery.violence.possible");
    expect(r.headline).toBe("Maaaring Robbery");
    expect(r.status).toBe("unsupported");
    expect(r.penalty).toBeUndefined();
    expect(r.table).toBeUndefined();
    expect(r.legalBasis.article).toBe("Art. 293, Art. 294");
    expect(r.legalBasis.sources).toEqual([sources.rpc_og, sources.ra7659, sources.ra9346]);
    expect(r.uncertainty).toMatchObject({ missing: [] });
    expect(r.explain.en).toContain("RA 9346");
    expect(r.nextSteps.map((s) => s.title).join(" ")).toContain("PAO");
  });

  it("is the same when the person says they handed it over: a threat can come before the handing over", () => {
    expect(run({ ...threat, consent: "entrusted" }).ruleId).toBe("robbery.violence.possible");
  });

  it("keeps threat, injury and weapon apart: a threat alone is enough, and so is a weapon alone", () => {
    expect(run({ ...threat, weapon: "no" }).ruleId).toBe("robbery.violence.possible");
    expect(run({ ...threat, threat: "no" }).ruleId).toBe("robbery.violence.possible");
    expect(conditionsText(run({ ...threat, weapon: "no" }))).toContain("nagbanta");
  });
});

describe("pack example 2: entry by breaking a window", () => {
  // “The owner returned home and found a bedroom window broken. A laptop and a camera ... were missing. A neighbor said they saw a person climb through that window.”
  const brokenWindow: Answers = { harm: "no", owner: "mine", consent: "no", manner: "force", entry: "broke", receptacle: "none" };

  it("says Maaaring Robbery and cites Art. 299(a) no. 2 or Art. 302 no. 2", () => {
    const r = run(brokenWindow);
    expect(r.ruleId).toBe("robbery.force.possible");
    expect(r.headline).toBe("Maaaring Robbery");
    expect(r.status).toBe("unsupported");
    expect(r.legalBasis.article).toBe("Art. 293, Art. 299, Art. 302");
    expect(conditionsText(r)).toContain("Art. 299(a), blg. 2 o Art. 302, blg. 2");
    expect(r.penalty).toBeUndefined();
  });

  it("does not ask the building type, whether they were armed, a value, or a dependency", () => {
    const asked = visibleQuestions(offenses.robbery, brokenWindow).map((q) => q.id);
    expect(asked).toEqual(["harm", "owner", "consent", "manner", "entry", "receptacle"]);
    const text = allStrings(offenses.robbery.questions.map(({ title, help, why, summaryLabel, choices }) => [title, help, why, summaryLabel, choices.map((c) => [c.label, c.hint])])).join(" ");
    expect(text).not.toMatch(/halaga|value|valor|armado|armed|dependency|₱/i);
  });

  it("does not decide from a damaged object alone: not knowing how they got in leaves it unclear", () => {
    const r = run({ ...brokenWindow, entry: "unsure" });
    expect(r.ruleId).toBe("robbery.unclear");
    expect(r.headline).toBe("Hindi pa malinaw kung Robbery");
    expect(missingFacts(r)).toEqual(["Kung paano sila nakapasok sa bahay o gusali"]);
  });

  it("an ordinary entrance with nothing forced is not shown to be robbery", () => {
    const r = run({ ...brokenWindow, entry: "ordinary" });
    expect(r.headline).not.toBe("Maaaring Robbery");
    expect(r.ruleId).toBe("robbery.unclear");
  });
});

describe("pack example 3: locked receptacle removed", () => {
  // “A person carried a locked cash box out of a private office. The box was later found open in a nearby vacant lot, and the cash ... was missing.”
  const box: Answers = { harm: "no", owner: "mine", consent: "no", manner: "force", entry: "unsure", receptacle: "carried" };

  it("says Maaaring Robbery from the receptacle alone, and keeps the unknown entry as missing", () => {
    const r = run(box);
    expect(r.ruleId).toBe("robbery.force.possible");
    expect(r.headline).toBe("Maaaring Robbery");
    expect(conditionsText(r)).toContain("Art. 299(b), blg. 2 o Art. 302, blg. 5");
    expect(missingFacts(r)).toEqual(["Kung paano sila nakapasok sa bahay o gusali"]);
  });

  it("cites a forced-open receptacle as Art. 299(b) no. 1 or Art. 302 no. 4", () => {
    expect(conditionsText(run({ ...box, receptacle: "broken" }))).toContain("Art. 299(b), blg. 1 o Art. 302, blg. 4");
  });
});

describe("serious harm", () => {
  it("one yes goes straight to the referral and asks nothing else", () => {
    expect(visibleQuestions(offenses.robbery, { harm: "yes" }).map((q) => q.id)).toEqual(["harm"]);
    const r = run({ harm: "yes" });
    expect(r.ruleId).toBe("robbery.referral.serious-harm");
    expect(r.status).toBe("unsupported");
    expect(r.penalty).toBeUndefined();
    expect(r.legalBasis.article).toBe("Art. 293, Art. 294");
    expect(r.explain.fil).toMatch(/^Mabigat ang nangyari, at ikinalulungkot namin/);
    expect(r.explain.fil).toContain("tumawag sa 911");
    const steps = r.nextSteps.map((s) => `${s.title} ${s.detail}`).join(" ");
    // Chloe's contacts, copied from the official pages she checked on Dec 8, 2026.
    expect(steps).toContain("Women and Children Protection Desk");
    expect(steps).toContain("0919-7777-377 / 0966-7255-961 / 0920-9071-717");
    expect(steps).toContain("(02) 8929-9436");
    expect(steps).not.toMatch(/DSWD/);
    expect(r.nextSteps.map((s) => s.href)).toEqual([
      "https://iacvawc.gov.ph/report-abuse/",
      "https://pcw.gov.ph/faq-republic-act-9262/",
      "https://iacvawc.gov.ph/report-abuse/",
      "https://pao.gov.ph/contact-us/",
    ]);
    expect(r.nextSteps.every((s) => s.hrefLabel?.includes("Dis 8, 2026"))).toBe(true);
  });

  it("does not mention the death penalty on the referral, but still lists RA 9346 as a source", () => {
    for (const harm of ["yes", "unsure"]) {
      const r = run({ harm });
      for (const text of Object.values(r.explain)) expect(text).not.toMatch(/RA 9346|kamatayan|kamatayon|death/i);
      expect(r.legalBasis.sources).toContain(sources.ra9346);
    }
  });

  it("ignores leftover answers to later questions", () => {
    const clean = run({ harm: "yes" });
    expect(assess({ offense: "robbery", via: "manual", answers: pruneAnswers(offenses.robbery, { harm: "yes", manner: "violence", threat: "yes" }) })).toMatchObject({
      ok: true,
      result: { ruleId: clean.ruleId },
    });
  });

  it("“Hindi sigurado” also goes straight to the referral, and is listed as missing", () => {
    expect(visibleQuestions(offenses.robbery, { harm: "unsure" }).map((q) => q.id)).toEqual(["harm"]);
    const r = run({ harm: "unsure" });
    expect(r.ruleId).toBe("robbery.referral.serious-harm-unsure");
    expect(r.status).toBe("unsupported");
    expect(r.penalty).toBeUndefined();
    expect(r.explain.fil).toMatch(/^Mabigat ang nangyari/);
    expect(missingFacts(r)).toContain("Kung may namatay, malubhang nasaktan, o inabuso nang sekswal");
  });
});

describe("no violence or force", () => {
  const base: Answers = { harm: "no", owner: "mine", consent: "no" };

  it("a secret taking or a found item is not shown to be robbery, and points to theft without a verdict", () => {
    for (const manner of ["stealth", "found"]) {
      const r = run({ ...base, manner });
      expect(r.ruleId).toBe("robbery.not-indicated");
      expect(r.explain.fil).toContain("Maaaring Pagnanakaw");
      expect(r.penalty).toBeUndefined();
    }
  });

  it("“Hindi sigurado” about how it was taken is unclear, never robbery", () => {
    const r = run({ ...base, manner: "unsure" });
    expect(r.ruleId).toBe("robbery.unclear");
    expect(missingFacts(r)).toEqual(["Kung paano nakuha ang gamit"]);
  });

  it("violence with no threat, injury or weapon is unclear, not robbery", () => {
    const r = run({ ...base, manner: "violence", hurt: "no", threat: "no", weapon: "no" });
    expect(r.ruleId).toBe("robbery.unclear");
    expect(r.headline).not.toBe("Maaaring Robbery");
  });

  it("violence that happened after the taking, or at an unknown time, is not shown to be robbery", () => {
    for (const timing of ["after", "unsure"]) {
      const r = run({ ...base, manner: "violence", hurt: "no", threat: "yes", weapon: "no", timing });
      expect(r.headline, timing).not.toBe("Maaaring Robbery");
    }
    expect(missingFacts(run({ ...base, manner: "violence", hurt: "no", threat: "yes", weapon: "no", timing: "unsure" }))).toHaveLength(1);
  });

  it("an unknown threat with no other fact is not used as proof", () => {
    const r = run({ ...base, manner: "violence", hurt: "no", threat: "unsure", weapon: "no", timing: "during" });
    expect(r.headline).not.toBe("Maaaring Robbery");
    expect(missingFacts(r)).toEqual(["Kung may nagbanta o nagpatakot"]);
  });
});

describe("review items", () => {
  it("lists what a lawyer has not confirmed, with the current Art. 294 and 299 sources", () => {
    const force = run({ harm: "no", owner: "mine", consent: "no", manner: "force", entry: "broke", receptacle: "none" });
    expect(force.uncertainty.review.join(" ")).toContain("“forced open” ang nasa Senate PDF");
    const violence = run({ harm: "no", owner: "mine", consent: "no", manner: "violence", hurt: "yes", threat: "no", weapon: "yes", timing: "before" });
    expect(violence.uncertainty.review.length).toBeGreaterThanOrEqual(3);
    expect(violence.uncertainty.review.join(" ")).toContain("Art. 294");
    expect(violence.uncertainty.review.join(" ")).not.toContain("Hindi pa naka-imbak");
  });

  it("flags a shared or disputed owner, and something the person says they handed over", () => {
    const r = run({ harm: "no", owner: "shared", consent: "entrusted", manner: "stealth" });
    expect(r.uncertainty.review).toHaveLength(2);
  });
});

describe("determinism", () => {
  it("gives the same result twice for the same answers", () => {
    const a: Answers = { harm: "no", owner: "held", consent: "unsure", manner: "violence", hurt: "yes", threat: "unsure", weapon: "no", timing: "before" };
    expect(run(a)).toEqual(run(a));
  });
});
