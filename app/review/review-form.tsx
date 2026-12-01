"use client";

import { useId, useState, type FormEvent } from "react";
import type { OffenseId } from "../_lib/assessment/types";
const disabled = "disabled:cursor-not-allowed disabled:opacity-50";
const primary = "inline-flex h-10 items-center gap-2 rounded-lg bg-nav-accent px-5 text-sm font-semibold text-nav-bg transition-opacity duration-150 enabled:hover:opacity-90";
const secondary = "inline-flex h-10 items-center gap-2 rounded-lg border border-nav-line bg-[#202020] px-5 text-sm font-medium text-nav-text transition-colors duration-150 enabled:hover:border-[#777777]";

type Verdict = "correct" | "needs_change";
type State =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; verdict: Verdict; note: string }
  | { kind: "error"; message: string };

const messages: Record<string, string> = {
  not_configured: "Saving notes isn't set up yet. Please send your note to the team directly.",
  forbidden: "This review link is no longer valid. Please ask the team for a new one.",
  invalid_reviewer: "Please enter your name.",
  note_too_long: "The note is too long (2,000 characters at most).",
  save_failed: "The note couldn't be saved. Please try again in a minute.",
};

export function ReviewForm({ offenseId, k, enabled }: { offenseId: OffenseId; k: string; enabled: boolean }) {
  const [reviewer, setReviewer] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const id = useId();

  async function submit(verdict: Verdict, e: FormEvent) {
    e.preventDefault();
    if (!reviewer.trim()) return setState({ kind: "error", message: messages.invalid_reviewer });
    setState({ kind: "saving" });
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ k, offenseId, reviewer, verdict, note }),
      });
      if (response.ok) return setState({ kind: "saved", verdict, note: note.trim() });
      const { error } = (await response.json().catch(() => ({}))) as { error?: string };
      setState({ kind: "error", message: messages[error ?? ""] ?? messages.save_failed });
    } catch {
      setState({ kind: "error", message: messages.save_failed });
    }
  }

  if (state.kind === "saved") {
    return (
      <div role="status" className="rounded-xl border border-nav-line border-l-2 border-l-nav-accent bg-[#202020] p-4 text-sm">
        <p className="font-medium text-nav-text">
          Recorded: {state.verdict === "correct" ? "Correct" : "Needs change"}. Thank you.
        </p>
        {state.note && <p className="mt-2 whitespace-pre-wrap text-nav-muted">“{state.note}”</p>}
        <button type="button" onClick={() => setState({ kind: "idle" })} className="mt-3 text-[13px] font-semibold text-nav-accent hover:underline">
          Add another note
        </button>
      </div>
    );
  }

  const saving = state.kind === "saving";
  return (
    <form className="space-y-3" onSubmit={(e) => submit("correct", e)} noValidate>
      {!enabled && (
        <p className="rounded-lg border border-nav-line bg-[#202020] px-3 py-2 text-[13px] text-nav-muted">
          Saving notes isn&apos;t set up yet; you can still read everything on this page.
        </p>
      )}
      <div>
        <label htmlFor={`${id}-name`} className="block text-[13px] font-medium text-nav-text">
          Your name
        </label>
        <input
          id={`${id}-name`}
          value={reviewer}
          onChange={(e) => setReviewer(e.target.value)}
          maxLength={100}
          autoComplete="name"
          className="mt-1.5 w-full rounded-lg border border-nav-line bg-[#202020] px-3 py-2.5 text-sm text-nav-text placeholder:text-nav-muted transition-colors focus:border-nav-accent focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor={`${id}-note`} className="block text-[13px] font-medium text-nav-text">
          Note (what is wrong, and the correct value or reading)
        </label>
        <textarea
          id={`${id}-note`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          rows={3}
          className="mt-1.5 w-full rounded-lg border border-nav-line bg-[#202020] px-3 py-2.5 text-sm text-nav-text placeholder:text-nav-muted transition-colors focus:border-nav-accent focus:outline-none"
        />
      </div>
      {state.kind === "error" && (
        <p role="alert" className="border-l-2 border-danger pl-3 text-[13px] font-medium text-nav-text">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={!enabled || saving}
          className={`${primary} ${disabled}`}
        >
          Correct
        </button>
        <button
          type="button"
          onClick={(e) => submit("needs_change", e)}
          disabled={!enabled || saving}
          className={`${secondary} ${disabled}`}
        >
          Needs change
        </button>
      </div>
    </form>
  );
}
