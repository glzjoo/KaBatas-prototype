import { describe, expect, it } from "vitest";
import { estafaBrackets, theftBrackets } from "../offenses";
import type { Duration } from "../types";

// Independent check of every bracket's duration. Each range is worked out from the bracket's
// penalty name using only the periods below, never from the brackets' min and max.
//
// Art. 76 table, Lawphil (https://lawphil.net/statutes/acts/act1930/act_3815_1930b.html), checked
// against the page by Hanna on 9 Dec 2026. Lawphil's arresto mayor row has two transcription
// errors ("to months."; minimum "From 1 to 2 months"); per Art. 27 (as amended by RA 7659,
// Sec. 21) arresto mayor runs "from one month and one day to six months", so its minimum period
// starts at 1 month and 1 day. See docs/legal-review/penalty-durations.md, decisions A and B.

type Period = "minimum" | "medium" | "maximum";
const PERIODS: Period[] = ["minimum", "medium", "maximum"];

const ART76: Record<string, Record<Period, [Duration, Duration]>> = {
  "arresto mayor": {
    minimum: [{ m: 1, d: 1 }, { m: 2 }], // start from Art. 27, not the Lawphil table
    medium: [{ m: 2, d: 1 }, { m: 4 }],
    maximum: [{ m: 4, d: 1 }, { m: 6 }],
  },
  "prisión correccional": {
    minimum: [{ m: 6, d: 1 }, { y: 2, m: 4 }],
    medium: [{ y: 2, m: 4, d: 1 }, { y: 4, m: 2 }],
    maximum: [{ y: 4, m: 2, d: 1 }, { y: 6 }],
  },
  "prisión mayor": {
    minimum: [{ y: 6, d: 1 }, { y: 8 }],
    medium: [{ y: 8, d: 1 }, { y: 10 }],
    maximum: [{ y: 10, d: 1 }, { y: 12 }],
  },
};

// "Arresto mayor (minimum at medium)", "Arresto mayor (buong saklaw)",
// "Arresto mayor (medium) hanggang prisión correccional (minimum)"
function rangeOf(penaltyName: string): [Duration, Duration] {
  const parts = penaltyName.toLowerCase().split(" hanggang ");
  const ends = parts.map((part) => {
    const m = part.match(/^(.+?) \((.+)\)$/);
    if (!m || !ART76[m[1]]) throw new Error(`Unknown penalty: ${part}`);
    const named = m[2] === "buong saklaw" ? PERIODS : (m[2].split(" at ") as Period[]);
    for (const p of named) if (!PERIODS.includes(p)) throw new Error(`Unknown period: ${p}`);
    const sorted = [...named].sort((a, b) => PERIODS.indexOf(a) - PERIODS.indexOf(b));
    return { penalty: ART76[m[1]], first: sorted[0], last: sorted[sorted.length - 1] };
  });
  const first = ends[0];
  const last = ends[ends.length - 1];
  return [first.penalty[first.first][0], last.penalty[last.last][1]];
}

describe("durations follow the penalty names (Arts. 27 and 76)", () => {
  it.each([...theftBrackets, ...estafaBrackets])("$ruleId: $penaltyName", (b) => {
    const [min, max] = rangeOf(b.penaltyName);
    expect({ min: b.min, max: b.max }).toEqual({ min, max });
  });

  it("theft of ₱500 or less is 1 month and 1 day to 4 months (decision A)", () => {
    expect(rangeOf("Arresto mayor (minimum at medium)")).toEqual([{ m: 1, d: 1 }, { m: 4 }]);
  });
});
