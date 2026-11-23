import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * This folder is copied as-is into the submission repo, so it must stay plain TypeScript:
 * no React, no Next.js, no browser APIs, and no imports from outside the folder.
 * storage.ts is the one exception: it wraps sessionStorage and stays as it is.
 */

const dir = dirname(fileURLToPath(import.meta.url));
const EXEMPT = "storage.ts";
const SELF = "portability.test.ts";

const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(f))
  .sort();

const isTestFile = (f: string) => /\.test\.ts$/.test(f) || f === "test-utils.ts";

const STRING_OR_COMMENT = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;
/** Source without comments or string contents (for spotting identifiers such as `window`). */
const codeOnly = (src: string) => src.replace(STRING_OR_COMMENT, (m, str: string | undefined) => (str ? '""' : ""));

const IMPORT_KEYWORD = /(?:\bfrom|\bimport\s*\(?|\brequire\s*\()\s*$/;
const BROWSER = /\b(window|sessionStorage|localStorage|navigator)\b|\bdocument\s*\./g;
const FRAMEWORK = /^(react|react-dom|next)(\/|$)/;
const DIRECTIVE = /^""\s*;?\s*$/m;

/** Module specifiers: a quoted string that directly follows `from`, `import` or `require(`. */
export function importsOf(src: string): string[] {
  const specs: string[] = [];
  let code = "";
  let last = 0;
  for (const m of src.matchAll(STRING_OR_COMMENT)) {
    code += src.slice(last, m.index);
    last = m.index + m[0].length;
    const str = m[1];
    if (str === undefined) continue; // a comment
    if (!str.startsWith("`") && IMPORT_KEYWORD.test(code.slice(-40))) specs.push(str.slice(1, -1));
    code += '""';
  }
  return specs;
}

/** A "use client" / "use server" directive: a statement that is only that string. */
function hasDirective(src: string): boolean {
  return /^\s*["']use (client|server)["']\s*;?\s*$/m.test(src) && DIRECTIVE.test(codeOnly(src));
}

export function browserUsesOf(src: string): string[] {
  return [...new Set([...codeOnly(src).matchAll(BROWSER)].map((m) => m[1] ?? "document."))];
}

function problemsIn(file: string): string[] {
  const src = readFileSync(join(dir, file), "utf8");
  // This guard must contain the very patterns it looks for, so it doesn't scan itself. Its own
  // imports (node:fs, node:path, node:url, vitest) are the ones listed at the top of this file.
  if (file === SELF) return [];
  const problems: string[] = [];
  for (const spec of importsOf(src)) {
    if (FRAMEWORK.test(spec)) problems.push(`imports ${spec}`);
    else if (spec.startsWith("./") && !spec.includes("..")) {
      const target = join(dir, spec);
      if (![target, `${target}.ts`, `${target}.tsx`].some((p) => existsSync(p))) problems.push(`imports ${spec}, which isn't in the folder`);
    } else if (!(isTestFile(file) && (spec === "vitest" || spec.startsWith("node:")))) problems.push(`imports ${spec} from outside the folder`);
  }
  if (hasDirective(src)) problems.push(`has a "use client"/"use server" directive`);
  problems.push(...browserUsesOf(src).map((use) => `uses ${use}`));
  return problems;
}

describe(`app/_lib/assessment stays portable (${files.length} files)`, () => {
  it("scans the engine files", () => {
    expect(files).toEqual(expect.arrayContaining(["engine.ts", "offenses.ts", "classify.ts", "types.ts", EXEMPT]));
  });

  it(`no file except ${EXEMPT} imports React or Next.js, imports from outside the folder, or uses browser APIs`, () => {
    const failures = files.filter((f) => f !== EXEMPT).flatMap((f) => problemsIn(f).map((p) => `${f}: ${p}`));
    expect(failures).toEqual([]);
  });

  // The detectors must be able to fail; otherwise a regex that matches nothing would pass.
  it(`the detectors catch what they look for (checked on ${EXEMPT} and a sample)`, () => {
    expect(browserUsesOf(readFileSync(join(dir, EXEMPT), "utf8"))).toEqual(expect.arrayContaining(["window", "sessionStorage"]));
    const sample = [
      `import { useState } from "react";`,
      `import Link from "next/link";`,
      `export { x } from "../outside";`,
      `const h = await import("next/headers");`,
      `const d = require("react-dom");`,
      `// import "ignored-in-a-comment";`,
      `const label = "the window is open";`,
      `document.title = "x";`,
    ].join("\n");
    expect(importsOf(sample)).toEqual(["react", "next/link", "../outside", "next/headers", "react-dom"]);
    expect(browserUsesOf(sample)).toEqual(["document."]);
    expect(hasDirective(`"use client";\nimport x from "./x";`)).toBe(true);
    expect(hasDirective(`const s = "use client";`)).toBe(false);
  });
});
