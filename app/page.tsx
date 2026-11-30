"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { classify } from "./_lib/assessment/classify";
import { clearAssessment, writeScenario } from "./_lib/assessment/storage";
import type { OffenseId } from "./_lib/assessment/types";
import { useT } from "./i18n";
import { ArrowRight, Info, lawsHref, Phone, site, Speaker, Spinner, Wallet } from "./ui";

const container = "mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-16";

const isOffense = (v: unknown): v is OffenseId | null => v === null || v === "theft" || v === "estafa" || v === "noise";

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
      <section className="relative bg-[url(/hero-courtroom.jpg)] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className={`relative py-12 md:py-16 ${container}`}>
          <p className="flex items-center gap-4 text-sm font-medium uppercase tracking-wider text-nav-accent">
            KaBatas
            <span className="h-px w-20 bg-nav-accent" />
          </p>
          <h1 className="mt-6 font-display text-[40px] font-bold leading-tight md:text-7xl">{t.home.title}</h1>
          <p className="mt-3 text-lg md:text-xl">{t.home.intro.slice(0, split)}</p>
          <p className="mt-2 text-base text-nav-muted md:text-lg">{t.home.intro.slice(split).trim()}</p>

          <div className="mt-8">
            <ScenarioForm />
          </div>
        </div>
      </section>

      <div className={`py-10 ${container}`}>
        <ExampleCards />

        <aside className="mt-8 flex gap-4 rounded-xl border border-[#51432C] bg-[#242017] p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-nav-accent" />
          <div>
            <p className="text-lg font-semibold text-nav-accent">{t.guide.reminder}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-nav-muted">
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
        className={`flex flex-col gap-4 rounded-xl border-2 bg-nav-text p-5 transition-colors md:flex-row md:items-center ${
          error ? "border-danger" : "border-transparent focus-within:border-nav-accent"
        }`}
      >
        <div className="min-w-0 flex-1">
          <label htmlFor="q" className="sr-only">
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
            className="block w-full resize-none scroll-mt-24 bg-transparent text-lg leading-relaxed text-nav-bg placeholder:text-[#666666] focus:outline-none"
          />
          <p className="mt-2 text-[13px] text-nav-line">Revised Penal Code · {site.coverage.city}</p>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-nav-accent px-8 font-semibold text-nav-bg transition-opacity duration-150 hover:opacity-90 disabled:cursor-wait disabled:opacity-80 md:w-auto"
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

      <div className="mt-3 min-h-5 text-sm" aria-live="polite">
        {error ? (
          <p id={errorId} className="font-medium text-nav-text">
            {error}
          </p>
        ) : (
          <p id={hintId} className="text-nav-text">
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
  { id: "noise", citation: "Iloilo City", Icon: Speaker },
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
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="halimbawa-title" className="font-display text-2xl font-bold md:text-[32px]">
          {t.home.examples}
        </h2>
        <Link href={lawsHref.page} className="flex shrink-0 items-center gap-2 text-sm font-medium text-nav-accent">
          {t.nav.laws} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {examples.map(({ id, citation, Icon }) => {
          const { text, label } = t.home.exampleCards[id];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => start(text)}
                disabled={pending !== null}
                aria-busy={pending === text}
                className="flex h-full w-full flex-col rounded-xl border border-nav-line bg-nav-hover p-5 text-left transition-colors duration-150 hover:border-nav-accent disabled:cursor-wait"
              >
                <span className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#30291E] text-nav-accent">
                    {pending === text ? <Spinner /> : <Icon className="h-5 w-5" />}
                  </span>
                  <span className="font-display text-xl font-bold text-nav-text">{label}</span>
                </span>
                <span className="mt-6 block text-[15px] leading-snug text-nav-muted">{text}</span>
                <span className="mt-auto flex items-center justify-between pt-6 text-sm font-medium text-nav-accent">
                  {citation}
                  <ArrowRight className="h-5 w-5" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
