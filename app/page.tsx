"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { classify } from "./_lib/assessment/classify";
import { isOffenseId } from "./_lib/assessment/offenses";
import { clearAssessment, writeScenario } from "./_lib/assessment/storage";
import type { OffenseId } from "./_lib/assessment/types";
import { useT } from "./i18n";
import { Alert, ArrowRight, container, Info, lawsHref, Phone, primaryButton, Spinner, surfaceCard, Wallet } from "./ui";

const isOffense = (v: unknown): v is OffenseId | null => v === null || isOffenseId(v);

async function classifyScenario(text: string): Promise<OffenseId | null> {
  try {
    const res = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const { offense } = (await res.json()) as { offense?: unknown };
      if (isOffense(offense)) return offense;
    }
  } catch {}
  return classify(text);
}

async function startAssessment(text: string, go: (href: string) => void) {
  const scenario = text.trim();
  clearAssessment();
  writeScenario(scenario);
  const offense = await classifyScenario(scenario);
  const id = Date.now().toString(36);
  go(offense ? `/assessment?o=${offense}&via=keyword&step=0&n=${id}` : `/assessment?u=1&n=${id}`);
}

export default function Home() {
  const t = useT();
  const split = t.home.intro.indexOf(". ") + 1;
  return (
    <div className="flex flex-1 flex-col bg-nav-bg text-nav-text">
      <section className="question-hero">
        <div className={`pt-9 pb-5 sm:pt-12 sm:pb-7 lg:pt-15 ${container}`}>
          <div className="mx-auto max-w-3xl text-center">
            <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-nav-accent">
              <span aria-hidden className="h-px w-8 bg-nav-accent/55" />
              KaBatas
              <span aria-hidden className="h-px w-8 bg-nav-accent/55" />
            </p>
            <h1 className="mt-3 text-balance font-display text-[36px] font-extrabold leading-[1.08] sm:text-[48px] lg:text-[56px]">
              {t.home.title}
            </h1>
            <p className="mt-2 text-base sm:text-lg">{t.home.intro.slice(0, split)}</p>
            <p className="mt-1 text-sm leading-relaxed text-nav-muted sm:text-base">{t.home.intro.slice(split).trim()}</p>

            <div className="mt-5 text-left sm:mt-7">
              <ScenarioForm />
            </div>
          </div>
        </div>
      </section>

      <div className={`pt-2 pb-6 sm:pb-8 ${container}`}>
        <ExampleCards />

        <aside className="mt-5 flex gap-3 rounded-xl border border-gold-line bg-gold-surface p-4 sm:mt-6">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-nav-accent" />
          <div>
            <p className="text-sm font-semibold text-nav-accent">{t.guide.reminder}</p>
            <p className="mt-1 text-sm leading-relaxed text-nav-muted">
              {t.guide.reminderLead} {t.guide.reminderBody}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ScenarioForm() {
  const router = useRouter();
  const t = useT();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const submitted = useRef(false);
  const errorId = useId();
  const hintId = useId();

  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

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

  // Grow with the text up to the CSS max height, then scroll inside.
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!value.trim()) {
      setError(t.home.emptyError);
      input.current?.focus();
      return;
    }
    setPending(true);
    submitted.current = true;
    void startAssessment(value, (href) => router.push(href));
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      form.current?.requestSubmit();
    }
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate>
      <div
        className={`rounded-xl border bg-field transition-colors duration-150 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-gold ${
          error ? "border-danger" : "border-field-line focus-within:border-nav-accent"
        }`}
      >
        <label htmlFor="q" className="block px-4 pt-3.5 text-sm font-semibold text-field-ink">
          {t.home.describe}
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
          placeholder={t.home.placeholder}
          className="block max-h-60 min-h-16 w-full resize-none scroll-mt-6 overflow-y-auto bg-transparent px-4 pt-1.5 pb-2 text-base leading-relaxed text-field-ink placeholder:text-field-muted focus-visible:outline-0"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2">
          <p className="text-xs leading-snug text-field-muted">Revised Penal Code</p>
          <button
            type="submit"
            disabled={pending}
            className={`${primaryButton} ml-auto disabled:cursor-wait disabled:opacity-80`}
          >
            {pending ? (
              <>
                <Spinner /> {t.home.submitting}
              </>
            ) : (
              <>
                {t.home.submit} <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-3 min-h-5 text-center text-sm" aria-live="polite">
        {error ? (
          <p id={errorId} className="font-medium text-danger">
            {error}
          </p>
        ) : (
          <p id={hintId} className="text-nav-muted">
            {t.home.hint} <span className="hidden sm:inline">{t.home.keyHint}</span>
          </p>
        )}
      </div>
    </form>
  );
}

const examples = [
  { id: "theft", citation: "Art. 308", Icon: Phone },
  { id: "estafa", citation: "Art. 315", Icon: Wallet },
  { id: "robbery", citation: "Art. 293", Icon: Alert },
] as const;

function ExampleCards() {
  const router = useRouter();
  const t = useT();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    const reset = () => setPending(null);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  useLayoutEffect(() => () => setPending(null), []);

  function start(text: string) {
    if (pending) return;
    setPending(text);
    void startAssessment(text, (href) => router.push(href));
  }

  return (
    <section aria-labelledby="halimbawa-title">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 id="halimbawa-title" className="font-display text-[22px] font-bold sm:text-2xl">
          {t.home.examples}
        </h2>
        <Link href={lawsHref.page} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded text-sm font-semibold text-nav-accent hover:underline">
          {t.nav.laws} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {examples.map(({ id, citation, Icon }) => {
          const { text, label } = t.home.exampleCards[id];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => start(text)}
                disabled={pending !== null}
                aria-busy={pending === text}
                className={`${surfaceCard} flex h-full w-full flex-col p-4 text-left transition-colors duration-150 not-disabled:hover:border-nav-accent not-disabled:hover:bg-nav-card-hover disabled:cursor-wait`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-gold-soft text-nav-accent">
                    {pending === text ? <Spinner /> : <Icon className="size-4" />}
                  </span>
                  <span className="font-display text-lg font-bold text-nav-text">{label}</span>
                </span>
                <span className="mt-2.5 block text-sm leading-relaxed text-nav-muted">{text}</span>
                <span className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold text-nav-accent">
                  {citation}
                  <ArrowRight className="size-4" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
