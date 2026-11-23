import { describe, expect, it } from "vitest";
import { offenses, pruneAnswers } from "./offenses";
import { allStrings, assessOrThrow, expectNone, reachableAnswers } from "./test-utils";

/*
 * The verified text of the Iloilo City noise ordinance is not loaded yet, so no answer may ever
 * produce a penalty, a fine, a table or a duration (CLAUDE.md: leave it `pending-data`).
 */

const paths = reachableAnswers(offenses.noise);

const PENALTY_TERM = /arresto|prisi[oó]n|reclusi[oó]n/i;
const DURATION = /\d+\s+(?:ka\s+|na\s+)?(?:taon|buwan|araw|tuig|bulan|adlaw|years?|months?|days?)\b/i;

describe("noise (Iloilo City ordinance, verified text not loaded)", () => {
  it("walks every combination of answers", () => {
    // Every noise question is always asked, so every combination of choices is reachable.
    expect(offenses.noise.questions.filter((q) => q.when).map((q) => q.id)).toEqual([]);
    const combinations = offenses.noise.questions.reduce((n, q) => n * q.choices.length, 1);
    expect(paths).toHaveLength(combinations);
    expect(new Set(paths.map((p) => JSON.stringify(p))).size).toBe(combinations);
    for (const p of paths) expect(pruneAnswers(offenses.noise, p)).toEqual(p);
  });

  it("never shows a penalty, a table, a fine or a duration", () => {
    const failures: string[] = [];
    for (const answers of paths) {
      const r = assessOrThrow("noise", answers);
      const text = allStrings(r).join("\n");
      const problems = [
        r.status !== "pending-data" && `status ${r.status}`,
        r.ruleId !== "noise.iloilo.pending" && `ruleId ${r.ruleId}`,
        r.penalty !== undefined && "has a penalty",
        r.table !== undefined && "has a table",
        text.includes("₱") && "mentions ₱",
        PENALTY_TERM.test(text) && `names a penalty (${text.match(PENALTY_TERM)![0]})`,
        DURATION.test(text) && `states a duration (${text.match(DURATION)![0]})`,
      ].filter(Boolean);
      if (problems.length > 0) failures.push(`${JSON.stringify(answers)}: ${problems.join(", ")}`);
    }
    expectNone(failures, "noise results show penalty data");
  });

  it("goes to the barangay exactly when both live in the same city", () => {
    for (const answers of paths) {
      expect(assessOrThrow("noise", answers).barangay, JSON.stringify(answers)).toBe(answers.sameCity === "yes");
    }
  });

  it("lists an unknown same city as missing, and nothing else", () => {
    for (const answers of paths) {
      const facts = assessOrThrow("noise", answers).uncertainty.missing.map((m) => m.fact);
      expect(facts, JSON.stringify(answers)).toEqual(
        answers.sameCity === "unknown" ? ["Kung nakatira kayo sa iisang lungsod o bayan"] : [],
      );
    }
  });
});
