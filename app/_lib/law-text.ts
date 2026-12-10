import { sources } from "./assessment/offenses";

/*
 * Articles whose official text may be stored in Supabase (legal_chunks) and shown on a result.
 * The text is only ever the stored statute, word for word; nothing here or in the UI writes,
 * shortens or translates it. The one exception is on screen only: displayLawText() hides the
 * amending Act's enclosing quotation marks (e.g. RA 10951's “…”); the stored text keeps them.
 * Penalties never come from this text: they come from offenses.ts.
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

/**
 * For display only; the stored text is never changed. An amending Act quotes the article it
 * rewrites: every paragraph opens with a quotation mark and the last one closes the quotation
 * (RA 10951, Secs. 81 and 85, as printed on Lawphil). Those enclosing marks are dropped on screen.
 * Quotation marks inside a paragraph stay. Text not quoted this way is returned unchanged.
 */
export function displayLawText(content: string): string {
  const paragraphs = content.split("\n\n");
  if (!paragraphs.every((p) => /^["“]/.test(p)) || !/["”]$/.test(content)) return content;
  const shown = paragraphs.map((p) => p.slice(1)).join("\n\n").slice(0, -1);
  // An odd number of marks left means the last one closed an inner quotation, not the Act's.
  if ((shown.match(/["“”]/g) ?? []).length % 2 !== 0) return content;
  return shown;
}

/** The official page for a source, shown when no text is stored. */
export const sourceFor = (ref: LawTextRef) => sources[ref.source];
