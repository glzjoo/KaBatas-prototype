"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { site } from "../_lib/site";
import { ArrowUp, Spinner } from "./icons";
import { startAssessment } from "./start-assessment";

export function ScenarioForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const submitted = useRef(false);
  const errorId = useId();
  const hintId = useId();

  // A page restored from the browser's back/forward cache would otherwise keep showing the spinner.
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Next.js keeps the homepage mounted but hidden after navigating away. When that happens
  // after a submit, clear the spinner and the sent text so coming back shows a fresh composer;
  // an unsent draft is kept.
  useLayoutEffect(
    () => () => {
      setPending(false);
      if (submitted.current) {
        submitted.current = false;
        setValue("");
      }
    },
    [],
  );

  function validate() {
    if (!value.trim()) {
      setError("Isulat muna ang nangyari bago magtanong.");
      input.current?.focus();
      return false;
    }
    setPending(true);
    submitted.current = true;
    return true;
  }

  // The story never goes in the URL: it is classified through a POST body, then only the
  // offense is put in the address (see start-assessment.ts).
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !validate()) return;
    void startAssessment(value, (href) => router.push(href));
  }

  // Enter submits, Shift+Enter adds a new line.
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      form.current?.requestSubmit();
    }
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate>
      <div
        className={`rounded-2xl border bg-surface shadow-[0_1px_2px_rgb(22_32_47/0.04),0_8px_24px_-12px_rgb(22_32_47/0.12)] transition-colors ${
          error ? "border-danger" : "border-line focus-within:border-navy/60"
        }`}
      >
        <label htmlFor="q" className="sr-only">
          Ilarawan ang nangyari
        </label>
        <textarea
          ref={input}
          id="q"
          rows={2}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={onKeyDown}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hintId}
          placeholder="Ilarawan ang nangyari… hal. nanakaw ang cellphone ko, ₱15,000"
          className="block w-full resize-none scroll-mt-24 bg-transparent px-4 pt-4 text-base leading-relaxed text-ink placeholder:text-subtle focus:outline-none sm:text-[15px]"
        />
        <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1">
          <span className="rounded-lg bg-paper px-2 py-1 text-[13px] text-muted">
            Revised Penal Code · {site.coverage.city}
          </span>
          <button
            type="submit"
            disabled={pending}
            aria-label={pending ? "Sinusuri" : "Tanungin"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white transition-colors hover:bg-navy-deep disabled:cursor-wait disabled:opacity-80"
          >
            {pending ? <Spinner /> : <ArrowUp className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="mt-2 min-h-5 text-[13px]" aria-live="polite">
        {error ? (
          <p id={errorId} className="font-medium text-danger">
            {error}
          </p>
        ) : (
          <p id={hintId} className="text-subtle">
            Filipino o English. Isama ang halaga, lugar, at kung may nasaktan.{" "}
            <span className="hidden sm:inline">Enter para magpadala, Shift + Enter para sa bagong linya.</span>
          </p>
        )}
      </div>
    </form>
  );
}
