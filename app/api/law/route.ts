import { findLawText } from "../../_lib/law-text";

/*
 * GET /api/law?source=rpc&article=308
 *
 * Returns the stored official text of one article from the Supabase table legal_chunks, with its
 * source_url, through the REST API (plain fetch, no SDK). Only the pairs in LAW_TEXT_ARTICLES are
 * accepted. The request carries no part of the person's story. Server-side only: the service-role
 * key never reaches the browser.
 *
 *   200 { source, article, sourceUrl, chunks: [{ paragraph, content }] }
 *   400 not_allowed     pair not in the list
 *   404 not_found       no stored text yet; the page shows only the source link
 *   503 not_configured  Supabase settings missing
 *   502 lookup_failed   Supabase refused or couldn't be reached
 */

type Row = { paragraph: string | null; content: string; source_url: string };

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ref = findLawText(params.get("source"), params.get("article"));
  if (!ref) return json({ error: "not_allowed" }, 400);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json({ error: "not_configured" }, 503);

  const query = new URLSearchParams({
    select: "paragraph,content,source_url",
    source_id: `eq.${ref.source}`,
    article: `eq.${ref.article}`,
    language: "eq.en",
    order: "id.asc",
  });

  let rows: Row[];
  try {
    const response = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/legal_chunks?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return json({ error: "lookup_failed" }, 502);
    rows = (await response.json()) as Row[];
    if (!Array.isArray(rows)) return json({ error: "lookup_failed" }, 502);
  } catch {
    return json({ error: "lookup_failed" }, 502);
  }

  if (rows.length === 0) return json({ error: "not_found" }, 404);
  return json(
    {
      source: ref.source,
      article: ref.article,
      sourceUrl: rows[0].source_url,
      chunks: rows.map((r) => ({ paragraph: r.paragraph, content: r.content })),
    },
    200,
  );
}
