import { sources } from "./assessment/offenses";

/*
 * Articles whose official text may be stored in Supabase (legal_chunks) and shown on a result.
 * The text is only ever the stored statute, word for word; nothing here or in the UI writes,
 * shortens or translates it. Penalties never come from this text: they come from offenses.ts.
 *
 * Each article number has one source: the amended text, not Lawphil's 1930 RPC page, for
 * Arts. 309, 310 and 315. Robbery (Chloe's pack): Art. 293 from the Official Gazette, Art. 294 as
 * amended by RA 7659 (Supreme Court E-Library), Arts. 299 and 302 as amended by RA 10951 from the
 * Senate's copy (not Lawphil), and Art. 301 from Act No. 3815.
 */
export const LAW_TEXT_ARTICLES = [
  { source: "rpc", article: "308" },
  { source: "rpc_og", article: "293" },
  { source: "ra7659", article: "294" }, // RA 7659, Sec. 9
  { source: "ra10951_senate", article: "299" }, // RA 10951, Sec. 79
  { source: "rpc", article: "301" },
  { source: "ra10951_senate", article: "302" }, // RA 10951, Sec. 80
  { source: "ra10951", article: "309" }, // RA 10951, Sec. 81
  { source: "bp71", article: "310" },
  { source: "ra10951", article: "315" }, // RA 10951, Sec. 85
  { source: "rpc", article: "332" },
] as const satisfies readonly { source: keyof typeof sources; article: string }[];

export type LawTextRef = (typeof LAW_TEXT_ARTICLES)[number];

/** The allowed pair for these query values, or undefined. */
export function findLawText(source: string | null, article: string | null): LawTextRef | undefined {
  return LAW_TEXT_ARTICLES.find((r) => r.source === source && r.article === article);
}

/** The articles named in a result's legal basis (e.g. "Art. 308 (kahulugan), Art. 309, par. 4") that may have stored text, in order. */
export function lawTextRefs(articleText: string): LawTextRef[] {
  const numbers = new Set([...articleText.matchAll(/Art\.\s*(\d+)/g)].map((m) => m[1]));
  return [...numbers].flatMap((n) => LAW_TEXT_ARTICLES.filter((r) => r.article === n));
}

/** The official page for a source, shown when no text is stored. */
export const sourceFor = (ref: LawTextRef) => sources[ref.source];
