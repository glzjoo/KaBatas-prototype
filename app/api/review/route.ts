import { passphraseMatches } from "../../review/passphrase";

/*
 * POST /api/review  { k, offenseId, reviewer, verdict: "correct" | "needs_change", note? }
 *
 * Saves one lawyer verdict to the Supabase table review_notes through its REST API (plain fetch,
 * no SDK). Server-side only: the service-role key never reaches the browser. The note is never
 * logged. Without Supabase settings it answers 503 "not_configured", so nothing is lost silently.
 */

const OFFENSES = new Set(["theft", "estafa", "robbery"]);
const VERDICTS = new Set(["correct", "needs_change"]);
const MAX_REVIEWER = 100;
const MAX_NOTE = 2000;

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  if (!passphraseMatches(body.k, process.env.REVIEW_PASSPHRASE)) return json({ error: "forbidden" }, 403);

  const { offenseId, verdict } = body;
  const reviewer = typeof body.reviewer === "string" ? body.reviewer.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (typeof offenseId !== "string" || !OFFENSES.has(offenseId)) return json({ error: "invalid_offense" }, 400);
  if (typeof verdict !== "string" || !VERDICTS.has(verdict)) return json({ error: "invalid_verdict" }, 400);
  if (!reviewer || reviewer.length > MAX_REVIEWER) return json({ error: "invalid_reviewer" }, 400);
  if (note.length > MAX_NOTE) return json({ error: "note_too_long" }, 400);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json({ error: "not_configured" }, 503);

  try {
    const response = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/review_notes`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ offense_id: offenseId, reviewer, verdict, note: note || null }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return json({ error: "save_failed" }, 502);
  } catch {
    return json({ error: "save_failed" }, 502);
  }
  return json({ ok: true }, 201);
}
