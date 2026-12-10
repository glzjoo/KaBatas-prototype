import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

/* fetch is stubbed: no request leaves the machine. */

const SECRET = "a-long-review-passphrase";
const valid = { k: SECRET, offenseId: "theft", reviewer: "Atty. Example", verdict: "needs_change", note: "Par. 4 range" };

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/review", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

beforeEach(() => {
  vi.stubEnv("REVIEW_PASSPHRASE", SECRET);
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co/");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/review", () => {
  it("rejects a wrong or missing passphrase before anything else", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect((await post({ ...valid, k: "wrong" })).status).toBe(403);
    expect((await post({ ...valid, k: undefined })).status).toBe(403);
    vi.stubEnv("REVIEW_PASSPHRASE", "");
    expect((await post(valid)).status).toBe(403);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("validates the body", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await post("not json")).status).toBe(400);
    expect(await (await post({ ...valid, offenseId: "arson" })).json()).toEqual({ error: "invalid_offense" });
    expect(await (await post({ ...valid, verdict: "maybe" })).json()).toEqual({ error: "invalid_verdict" });
    expect(await (await post({ ...valid, reviewer: "   " })).json()).toEqual({ error: "invalid_reviewer" });
    expect(await (await post({ ...valid, note: "x".repeat(2001) })).json()).toEqual({ error: "note_too_long" });
  });

  it("says not_configured (503) until Supabase is set up", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const response = await post(valid);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not_configured" });
  });

  it("writes one row to review_notes with the server-side key", async () => {
    const fetchSpy = vi.fn<typeof fetch>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    const response = await post(valid);
    expect(response.status).toBe(201);
    const [url, init = {}] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://example.supabase.co/rest/v1/review_notes");
    const headers = init.headers as Record<string, string>;
    expect(headers.apikey).toBe("service-role-test");
    expect(headers.Authorization).toBe("Bearer service-role-test");
    expect(JSON.parse(init.body as string)).toEqual({
      offense_id: "theft",
      reviewer: "Atty. Example",
      verdict: "needs_change",
      note: "Par. 4 range",
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it.each(["theft", "estafa", "robbery"])("accepts a verdict on %s", async (offenseId) => {
    const fetchSpy = vi.fn<typeof fetch>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    expect((await post({ ...valid, offenseId })).status).toBe(201);
    expect(JSON.parse(fetchSpy.mock.calls[0][1]!.body as string).offense_id).toBe(offenseId);
  });

  it("stores an empty note as null", async () => {
    const fetchSpy = vi.fn<typeof fetch>(async () => new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    await post({ ...valid, note: "  " });
    expect(JSON.parse(fetchSpy.mock.calls[0][1]!.body as string).note).toBeNull();
  });

  it("reports save_failed (502) when Supabase refuses or can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));
    expect((await post(valid)).status).toBe(502);
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect(await (await post(valid)).json()).toEqual({ error: "save_failed" });
  });
});
