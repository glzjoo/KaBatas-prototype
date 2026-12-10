import { describe, expect, it } from "vitest";
import { isReferral, nextStepsFor, roles } from "../next-steps";
import { assistance, offenses, referralContacts } from "../offenses";
import type { OffenseId } from "../types";
import { assessOrThrow, reachableAnswers } from "./test-utils";

const contacts = [referralContacts.pnp, referralContacts.wcpd, referralContacts.alingPulis, referralContacts.paoCentral];
const legalHelp = [assistance.pao.href, assistance.ibp.href];

describe("next steps shown on the results page", () => {
  it("shows the four serious-harm contacts, with their links, whatever role is picked", () => {
    for (const harm of ["yes", "unsure"]) {
      const r = assessOrThrow("robbery", { harm });
      expect(isReferral(r)).toBe(true);
      for (const { id } of roles) {
        const steps = nextStepsFor(r, id);
        expect(steps, `${harm}/${id}`).toEqual(contacts);
        expect(steps.every((s) => s.href?.startsWith("https://"))).toBe(true);
      }
    }
  });

  it("leaves PAO and IBP out of the victim's list (the legal-help box shows them) and keeps every other step", () => {
    for (const id of ["robbery", "estafa", "theft"] as OffenseId[]) {
      for (const answers of reachableAnswers(offenses[id]).slice(0, 3000)) {
        const r = assessOrThrow(id, answers);
        if (isReferral(r)) continue;
        const steps = nextStepsFor(r, "victim");
        expect(steps.filter((s) => s.href && legalHelp.includes(s.href))).toEqual([]);
        expect(steps).toEqual(r.nextSteps.filter((s) => !s.href || !legalHelp.includes(s.href)));
      }
    }
  });

  it("treats only the serious-harm results as referrals", () => {
    expect(isReferral(assessOrThrow("robbery", { harm: "no", owner: "mine", consent: "no", manner: "stealth" }))).toBe(false);
  });
});
