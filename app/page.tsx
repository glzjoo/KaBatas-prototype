"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { classify } from "./_lib/assessment/classify";
import { isOffenseId } from "./_lib/assessment/offenses";
import { clearAssessment, writeScenario } from "./_lib/assessment/storage";
import type { OffenseId } from "./_lib/assessment/types";
import { useT } from "./i18n";
import { Alert, ArrowRight, container, Info, lawsHref, pageTop, Phone, primaryButton, Spinner, surfaceCard, Wallet } from "./ui";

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
  return (
    // Tablet and up: one group, centred between the top of the page and the footer.
    // Phones (below md): app-like first screen. The hero takes the free space and centres in
    // it; chips, story box and hint sit at the bottom. Example cards are replaced by the chips
    // there; the reminder and footer follow on scroll. No auto margins or centring of the
    // whole page on phones, so content that outgrows the screen scrolls instead of clipping.
    <div className="question-page flex flex-1 flex-col bg-nav-bg text-nav-text md:justify-center">
      <section className="question-hero-glow flex flex-col max-md:min-h-[calc(100dvh_-_var(--spacing-topbar))]">
        <div className={`${pageTop} ${container} flex flex-1 flex-col max-md:gap-6`}>
          <div className="mx-auto flex max-w-3xl flex-col gap-3 text-center max-md:flex-1 max-md:justify-center max-md:pb-[min(10dvh,5rem)] sm:gap-0">
            <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-nav-accent">
              <span aria-hidden className="h-px w-8 bg-nav-accent/55" />
              KaBatas
              <span aria-hidden className="h-px w-8 bg-nav-accent/55" />
            </p>
            <h1 className="text-balance font-display text-[34px] font-extrabold leading-[1.1] sm:mt-3 sm:text-[48px] sm:leading-[1.08] lg:text-[56px]">
              {t.home.title}
            </h1>
            <p className="mx-auto text-pretty text-base font-medium sm:mt-4 sm:text-xl">{t.home.intro}</p>
          </div>

          {/* The input spans most of the frame so it lines up with the examples below. */}
          <div className="w-full md:mt-9 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ScenarioForm />
          </div>
        </div>
      </section>

      <div className={`pb-5 sm:pb-8 md:pt-16 ${container}`}>
        <div className="max-md:hidden">
          <ExampleCards />
        </div>

        <aside className="mt-6 flex gap-3 rounded-xl border border-gold-line bg-gold-surface py-4 px-4 sm:px-6 lg:px-8">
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
      {/* Phones only: example chips. A chip fills the box with the full example, so the
          person reads it (and can edit it) before asking. Desktop keeps the example cards. */}
      <div
        role="group"
        aria-label={t.home.examples}
        className="mb-3 flex snap-x gap-2 overflow-x-auto [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {examples.map(({ id, citation, Icon }) => {
          const { text, label } = t.home.exampleCards[id];
          return (
            <button
              key={id}
              type="button"
              title={text}
              onClick={() => {
                setValue(text);
                if (error) setError(null);
                input.current?.focus();
              }}
              className="flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border border-surface-card-line bg-surface-card py-2 pr-4 pl-3 text-sm font-semibold text-nav-text transition-colors duration-150 hover:border-nav-accent"
            >
              <Icon className="size-4 text-nav-accent" />
              {label}
              <span className="font-medium text-nav-muted">{citation}</span>
            </button>
          );
        })}
      </div>
      <div
        className={`home-field rounded-2xl border bg-field md:rounded-xl transition-colors duration-150 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-gold ${
          error ? "border-danger" : "border-field-line focus-within:border-nav-accent"
        }`}
      >
        <label htmlFor="q" className="sr-only">
          {t.home.describe}
        </label>
        {/* Grows with the text; capped by the viewport too, so it stays usable with the
            mobile keyboard open. */}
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
          className="block max-h-[min(15rem,40dvh)] min-h-24 w-full resize-none scroll-mt-6 overflow-y-auto bg-transparent px-4 py-3.5 text-base leading-relaxed text-pretty text-field-ink placeholder:text-field-muted focus-visible:outline-0 sm:min-h-22 sm:px-5 sm:py-4 sm:text-[17px]"
        />
        <div className="flex flex-nowrap items-center justify-between gap-3 border-t border-field-muted/25 py-2 pr-2 pl-4 sm:px-5">
          <p className="min-w-0 truncate text-sm leading-snug text-field-muted">Revised Penal Code</p>
          {/* Disabled while empty. Enter on an empty box still submits (requestSubmit) and
              shows the empty-story message. */}
          <button
            type="submit"
            disabled={pending || !value.trim()}
            className={`${primaryButton} shrink-0 whitespace-nowrap px-5! ${pending ? "disabled:cursor-wait disabled:opacity-80" : "disabled:saturate-0"}`}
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
          <p id={hintId} className="max-w-none text-nav-text/85">
            {t.home.hint} <span className="hidden text-nav-muted sm:inline">{t.home.keyHint}</span>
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
      <div className="mb-4 flex items-center justify-between gap-4 sm:mb-5">
        <h2 id="halimbawa-title" className="font-display text-2xl font-bold sm:text-[30px]">
          {t.home.examples}
        </h2>
        <Link href={lawsHref.page} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded text-sm font-semibold text-nav-accent hover:underline">
          {t.nav.laws} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <ul className="grid gap-4 md:grid-cols-3 lg:gap-5">
        {examples.map(({ id, citation, Icon }) => {
          const { text, label } = t.home.exampleCards[id];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => start(text)}
                disabled={pending !== null}
                aria-busy={pending === text}
                className={`${surfaceCard} flex h-full w-full flex-col p-5 sm:px-6 lg:px-8 text-left md:min-h-48 transition-colors duration-150 not-disabled:hover:border-nav-accent not-disabled:hover:bg-nav-card-hover disabled:cursor-wait`}
              >
                <span className="flex items-center gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-nav-accent">
                    {pending === text ? <Spinner /> : <Icon className="size-5" />}
                  </span>
                  <span className="font-display text-xl font-bold text-nav-text">{label}</span>
                </span>
                <span className="mt-3.5 block text-pretty text-[15px] leading-relaxed text-nav-muted sm:mt-4 sm:text-base">{text}</span>
                <span className="mt-auto flex items-center justify-between pt-4 text-sm font-semibold tracking-wide text-nav-accent sm:pt-5">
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
