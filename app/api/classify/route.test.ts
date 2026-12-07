import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

/* Made-up stories only. fetch is stubbed, so no request leaves the machine. */

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/classify", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

const geminiReplies = (text: string) =>
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text }] } }] })));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/classify", () => {
  it("rejects a body that isn't JSON with a text string", async () => {
    expect((await post("not json")).status).toBe(400);
    expect((await post({ text: 42 })).status).toBe(400);
    expect((await post({})).status).toBe(400);
  });

  it("uses the keyword matcher when no API key is set, without calling the network", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const response = await post({ text: "Ninakaw ang cellphone ko" });
    expect(await response.json()).toEqual({ offense: "theft", via: "keyword" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("uses the model's answer when a key is set", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    geminiReplies("estafa");
    expect(await (await post({ text: "Hiniram niya ang pera ko at hindi na ibinalik" })).json()).toEqual({ offense: "estafa", via: "model" });
  });

  it("falls back to keywords when Gemini fails (e.g. no credit)", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: {} }, { status: 429 })));
    expect(await (await post({ text: "Na-scam ako sa online selling" })).json()).toEqual({ offense: "estafa", via: "keyword" });
  });

  it("never echoes the story back and is never cached", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    geminiReplies("theft");
    const response = await post({ text: "Ninakaw ang bisikleta ni Juan dela Cruz" });
    expect(await response.text()).not.toContain("Juan");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
