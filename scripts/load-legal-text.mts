// Usage: npm run load:legal [-- --dry-run]. Skips files marked "pending".
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const DIR = "legal-text";
const EMBED_MODEL = "gemini-embedding-001";
const DIMENSIONS = 768; // must match vector(768) in the migration
const LANGUAGES = ["en", "fil", "hil"];

type Chunk = { article: string; paragraph?: string | null; content: string };
type LegalFile = {
  source_id: string;
  source_url: string;
  language: string;
  pending?: boolean;
  chunks: Chunk[];
};

function validate(name: string, f: LegalFile): string[] {
  const errors: string[] = [];
  if (!f.source_id) errors.push("missing source_id");
  if (!f.source_url?.startsWith("https://")) errors.push("source_url must be an https URL");
  if (!LANGUAGES.includes(f.language)) errors.push(`language must be one of ${LANGUAGES.join(", ")}`);
  if (!Array.isArray(f.chunks) || f.chunks.length === 0) errors.push("chunks is empty");
  f.chunks?.forEach((c, i) => {
    if (!c.article) errors.push(`chunk ${i}: missing article`);
    if (!c.content?.trim()) errors.push(`chunk ${i}: empty content`);
  });
  return errors.map((e) => `${name}: ${e}`);
}

async function embed(apiKey: string, texts: string[]): Promise<number[][]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:batchEmbedContents`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      requests: texts.map((text) => ({
        model: `models/${EMBED_MODEL}`,
        content: { parts: [{ text }] },
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: DIMENSIONS,
      })),
    }),
  });
  if (!response.ok) throw new Error(`Gemini embedding failed with HTTP ${response.status}`);
  const data = (await response.json()) as { embeddings: { values: number[] }[] };
  for (const e of data.embeddings) {
    if (e.values.length !== DIMENSIONS) throw new Error(`Expected ${DIMENSIONS} dimensions, got ${e.values.length}`);
  }
  return data.embeddings.map((e) => e.values);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const names = (await readdir(DIR)).filter((n) => n.endsWith(".json")).sort();
  const files: [string, LegalFile][] = [];
  const errors: string[] = [];

  for (const name of names) {
    const f = JSON.parse(await readFile(join(DIR, name), "utf8")) as LegalFile;
    if (f.pending) {
      console.log(`skip  ${name} (pending official text)`);
      continue;
    }
    errors.push(...validate(name, f));
    files.push([name, f]);
  }
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  if (dryRun || files.length === 0) {
    console.log(`${files.length} file(s) valid${dryRun ? " (dry run, nothing loaded)" : ", nothing to load"}.`);
    return;
  }

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !GEMINI_API_KEY) {
    throw new Error("Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and GEMINI_API_KEY in .env.local");
  }
  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

  for (const [name, f] of files) {
    const vectors = await embed(GEMINI_API_KEY, f.chunks.map((c) => c.content));
    // Replace the whole source+language so re-runs don't duplicate rows.
    const del = await db.from("legal_chunks").delete().eq("source_id", f.source_id).eq("language", f.language);
    if (del.error) throw new Error(`${name}: delete failed: ${del.error.message}`);
    const ins = await db.from("legal_chunks").insert(
      f.chunks.map((c, i) => ({
        source_id: f.source_id,
        article: c.article,
        paragraph: c.paragraph ?? null,
        language: f.language,
        content: c.content,
        source_url: f.source_url,
        embedding: vectors[i],
      })),
    );
    if (ins.error) throw new Error(`${name}: insert failed: ${ins.error.message}`);
    console.log(`load  ${name} (${f.chunks.length} chunks)`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
