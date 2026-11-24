import { classify, classifyWithModel, DEFAULT_GEMINI_MODEL, geminiCaller, MAX_SCENARIO_LENGTH } from "../../_lib/assessment/classify";

// The story is never logged or stored. Without GEMINI_API_KEY the keyword matcher answers.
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
