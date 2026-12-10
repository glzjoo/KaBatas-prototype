import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

/*
 * The lawyer reads docs/legal-review/<file> on the review page itself, next to the verdict form, so
 * they can read and answer in one place without a GitHub link. The files ship with the /review route through
 * outputFileTracingIncludes in next.config.ts. They are our own files, so their HTML is trusted.
 */
export function reviewDocHtml(file: string): string | null {
  if (!/^[a-z0-9-]+\.md$/.test(file)) return null;
  let text: string;
  try {
    text = readFileSync(join(/* turbopackIgnore: true */ process.cwd(), "docs", "legal-review", file), "utf8");
  } catch {
    return null;
  }
  // The section already has its own heading; drop the file's top-level title.
  const body = text.replace(/^# .*\r?\n/, "");
  return marked.parse(body, { async: false, gfm: true });
}
