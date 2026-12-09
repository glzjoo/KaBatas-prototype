import { formatRange } from "../_lib/assessment/engine";
import { estafaBrackets, offenses, sources, theftBrackets } from "../_lib/assessment/offenses";
import type { Bracket, LocalizedText, OffenseId, Source } from "../_lib/assessment/types";

/*
 * What the lawyer reviews, taken straight from offenses.ts: no copy, no rewording. The
 * interpretations awaiting review live in docs/legal-review/<offense>.md and are shown from that
 * file, not retyped, so there is one source for each.
 */

export type SheetRow = {
  value: string;
  label: string;
  clause: string;
  penaltyName: string;
  durationEn: string;
  durationFil: string;
  barangayEligible: boolean;
};

export type SheetSection = {
  id: OffenseId;
  name: LocalizedText;
  ref: string;
  definition: LocalizedText;
  /**
   * "brackets": rows the app computes; "pending-data": recognised, but no verified text loaded;
   * "not-computed": facts and referral only, by decision: no penalty, table or threshold is held.
   */
  status: "brackets" | "pending-data" | "not-computed";
  rows: SheetRow[];
  sources: Source[];
  /** File in docs/legal-review/ shown under the section (app/review/docs.ts). */
  reviewDoc?: string;
};

const row = (b: Bracket): SheetRow => ({
  value: b.value,
  label: b.label,
  clause: b.clause,
  penaltyName: b.penaltyName,
  durationEn: formatRange(b.min, b.max, "en"),
  durationFil: formatRange(b.min, b.max, "fil"),
  barangayEligible: b.barangayEligible,
});

export function reviewSheet(): SheetSection[] {
  const { theft, estafa, robbery } = offenses;
  const base = (o: typeof theft) => ({ id: o.id, name: o.name, ref: o.ref, definition: o.definition });
  return [
    {
      ...base(theft),
      status: "brackets",
      rows: theftBrackets.map(row),
      // Art. 309 as amended (RA 10951), Art. 310 (BP 71), Arts. 308 and 332 (Act 3815).
      sources: [sources.ra10951, sources.bp71, sources.rpc],
      reviewDoc: "theft.md",
    },
    {
      ...base(estafa),
      status: "brackets",
      rows: estafaBrackets.map(row),
      // RA 10951, Sec. 85 re-enacts all of Art. 315.
      sources: [sources.ra10951],
      reviewDoc: "estafa.md",
    },
    {
      ...base(robbery),
      status: "not-computed",
      rows: [],
      // Art. 293 (Act 3815), Arts. 299 and 302 (RA 10951, Secs. 79–80), Art. 294 (RA 7659 Sec. 9, PD 767), RA 9346.
      sources: [sources.rpc_og, sources.ra10951_senate, sources.ra7659, sources.pd767, sources.ra9346],
      reviewDoc: "robbery.md",
    },
  ];
}
