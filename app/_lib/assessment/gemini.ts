import type { CallModel } from "./classify-ai";

/*
 * Gemini API adapter using plain fetch (no SDK dependency). The API key is passed in by the
 * server; this file never reads environment variables. The key travels in the
 * `x-goog-api-key` header, never in the URL, and errors never include the prompt or reply.
 */

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

type Options = {
  apiKey: string;
  model?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

type GenerateContentResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

export function geminiCaller({ apiKey, model = DEFAULT_GEMINI_MODEL, timeoutMs = 8000, fetchImpl = fetch }: Options): CallModel {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  return async (prompt) => {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 256 },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`Gemini request failed with HTTP ${response.status}`);
    const data = (await response.json()) as GenerateContentResponse;
    return (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  };
}
