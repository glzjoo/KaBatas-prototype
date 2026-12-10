import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lawTextRefs } from "../../_lib/law-text";
import { GET } from "./route";

/* fetch is stubbed: no request leaves the machine. The rows below are placeholders, not statute text. */

const get = (qs: string) => GET(new Request(`http://localhost/api/law?${qs}`));

const rows = [
  { paragraph: null, content: "First stored chunk.", source_url: "https://example.org/rpc" },
  { paragraph: "2", content: "Second stored chunk.", source_url: "https://example.org/rpc" },
];

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co/");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GET /api/law", () => {
  it("returns the stored text and source_url for an allowed pair", async () => {
    const fetchSpy = vi.fn<typeof fetch>(async () => Response.json(rows));
    vi.stubGlobal("fetch", fetchSpy);
    const response = await get("source=rpc&article=308");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      source: "rpc",
      article: "308",
      sourceUrl: "https://example.org/rpc",
      chunks: [
        { paragraph: null, content: "First stored chunk." },
        { paragraph: "2", content: "Second stored chunk." },
      ],
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");

    const [url, init = {}] = fetchSpy.mock.calls[0];
    const sent = new URL(String(url));
    expect(sent.origin + sent.pathname).toBe("https://example.supabase.co/rest/v1/legal_chunks");
    expect(sent.searchParams.get("source_id")).toBe("eq.rpc");
    expect(sent.searchParams.get("article")).toBe("eq.308");
    expect(sent.searchParams.get("language")).toBe("eq.en");
    const headers = init.headers as Record<string, string>;
    expect(headers.apikey).toBe("service-role-test");
    expect(headers.Authorization).toBe("Bearer service-role-test");
  });

  it("answers not_found (404) when no text is stored", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([])));
    const response = await get("source=ra10951&article=309");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "not_found" });
  });

  it("refuses a pair that isn't allowed, before calling Supabase", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    for (const qs of ["source=rpc&article=309", "source=rpc&article=293", "source=lgc&article=408", "article=308", "", "source=rpc&article=308%20or%201"]) {
      const response = await get(qs);
      expect(response.status, qs).toBe(400);
      expect(await response.json()).toEqual({ error: "not_allowed" });
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("says not_configured (503) until Supabase is set up", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const response = await get("source=rpc&article=308");
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not_configured" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports lookup_failed (502) when Supabase refuses or can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));
    expect((await get("source=rpc&article=308")).status).toBe(502);
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect(await (await get("source=rpc&article=308")).json()).toEqual({ error: "lookup_failed" });
  });
});

describe("lawTextRefs", () => {
  it("finds the stored-text articles a result names, once each, in order", () => {
    expect(lawTextRefs("Art. 308 (kahulugan), Art. 309, par. 4 (parusa), Art. 310 (qualified theft)")).toEqual([
      { source: "rpc", article: "308" },
      { source: "ra10951", article: "309" },
      { source: "bp71", article: "310" },
    ]);
    expect(lawTextRefs("Art. 315, par. 2(d)")).toEqual([{ source: "ra10951", article: "315" }]);
    expect(lawTextRefs("Art. 332")).toEqual([{ source: "rpc", article: "332" }]);
  });

  it("finds the robbery articles, each from one source", () => {
    expect(lawTextRefs("Art. 293, Art. 299, Art. 302")).toEqual([
      { source: "rpc_og", article: "293" },
      { source: "ra10951_senate", article: "299" },
      { source: "ra10951_senate", article: "302" },
    ]);
    // Art. 294 from RA 7659 (Supreme Court E-Library); Art. 301 from Act No. 3815.
    expect(lawTextRefs("Art. 294, Art. 301")).toEqual([
      { source: "ra7659", article: "294" },
      { source: "rpc", article: "301" },
    ]);
  });

  it("finds nothing for articles without stored text", () => {
    expect(lawTextRefs("Art. 263")).toEqual([]);
    expect(lawTextRefs("Art. III, Sec. 20")).toEqual([]);
    expect(lawTextRefs("Sec. 3")).toEqual([]);
  });
});
