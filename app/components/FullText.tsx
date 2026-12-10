"use client";

import { useId, useState } from "react";
import { displayLawText, sourceFor, type LawTextRef } from "../_lib/law-text";
import { useT } from "../i18n";
import { ChevronDown, External } from "../ui";

/* Expands to the stored official text of one article, word for word, with a link to its source. */
type LawText = { sourceUrl: string; chunks: { paragraph: string | null; content: string }[] };
type FullTextState = { status: "idle" | "loading" | "missing" | "unavailable" } | { status: "ready"; text: LawText };

/* Match the surrounding Results or Laws surface. */
const tones = {
  default: { box: "rounded-lg bg-nav-inset", hover: "hover:bg-nav-line", line: "border-nav-line" },
  card: { box: "rounded-xl border border-surface-inset-line bg-surface-bar", hover: "hover:bg-surface-bar-hover", line: "border-surface-inset-line" },
};

export function FullText({ lawRef, tone = "default" }: { lawRef: LawTextRef; tone?: keyof typeof tones }) {
  const t = useT();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FullTextState>({ status: "idle" });
  const source = sourceFor(lawRef);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (!next || state.status === "ready" || state.status === "loading") return;
    setState({ status: "loading" });
    try {
      const response = await fetch(`/api/law?${new URLSearchParams({ source: lawRef.source, article: lawRef.article })}`);
      if (response.status === 404) return setState({ status: "missing" });
      if (!response.ok) throw new Error();
      setState({ status: "ready", text: (await response.json()) as LawText });
    } catch {
      setState({ status: "unavailable" });
    }
  }

  const sourceLink = (href: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-nav-accent hover:underline">
      {source.title} <External className="h-3.5 w-3.5" />
    </a>
  );

  return (
    <div className={`overflow-hidden ${tones[tone].box}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className={`flex w-full items-center justify-between gap-4 rounded-lg px-inset py-3 text-left text-sm transition-colors focus-visible:outline-offset-[-2px] ${tones[tone].hover}`}
      >
        <span className="font-semibold text-nav-accent">
          {tone === "card" ? (
            <>
              <span className="sr-only">{t.results.viewFullText} · </span>Art. {lawRef.article}
            </>
          ) : (
            <>
              {t.results.viewFullText} · Art. {lawRef.article}
            </>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-nav-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className={`border-t px-inset py-4 text-base ${tones[tone].line}`} aria-live="polite">
          {state.status === "ready" ? (
            <>
              <p className="text-sm text-nav-muted">{t.results.fullTextNote}</p>
              <div lang="en" className="mt-3 max-h-96 space-y-3 overflow-y-auto whitespace-pre-line leading-relaxed text-nav-text">
                {state.text.chunks.map((c, i) => (
                  <p key={i}>{displayLawText(c.content)}</p>
                ))}
              </div>
              <p className="mt-3 text-nav-muted">
                {t.results.fullTextSource}: {sourceLink(state.text.sourceUrl)}
              </p>
            </>
          ) : state.status === "missing" || state.status === "unavailable" ? (
            <p className="text-nav-muted">
              {state.status === "missing" ? t.results.fullTextMissing : t.results.fullTextUnavailable} {sourceLink(source.url)}
            </p>
          ) : (
            <p className="text-nav-muted">{t.results.fullTextLoading}</p>
          )}
        </div>
      )}
    </div>
  );
}
