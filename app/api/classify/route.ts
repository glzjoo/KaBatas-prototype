import { classify } from "../../_lib/assessment/classify";
import { classifyWithModel, MAX_SCENARIO_LENGTH } from "../../_lib/assessment/classify-ai";
import { DEFAULT_GEMINI_MODEL, geminiCaller } from "../../_lib/assessment/gemini";

/*
 * POST /api/classify  { "text": "<scenario>" }  →  { "offense": "theft" | "estafa" | "noise" | null, "via": "model" | "keyword" }
 *
 * The scenario arrives in the request body (never the URL) and is never logged or stored.
 * GEMINI_API_KEY is read here only, on the server; without it the keyword matcher answers.
 */
export async function POST(request: Request) {
  let text: unknown;
  try {
    ({ text } = (await request.json()) as { text?: unknown });
  } catch {
    return Response.json({ error: "Send JSON: { \"text\": \"...\" }" }, { status: 400 });
  }
  if (typeof text !== "string") return Response.json({ error: "`text` must be a string." }, { status: 400 });

  const headers = { "Cache-Control": "no-store" };
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ offense: classify(text.trim().slice(0, MAX_SCENARIO_LENGTH)), via: "keyword" }, { headers });
  }
  const callModel = geminiCaller({ apiKey, model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL });
  return Response.json(await classifyWithModel(text, callModel), { headers });
}
