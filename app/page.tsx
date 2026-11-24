"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { classify } from "./_lib/assessment/classify";
import { clearAssessment, writeScenario } from "./_lib/assessment/storage";
import type { OffenseId } from "./_lib/assessment/types";
import { ArrowUp, Phone, site, Speaker, Spinner, Wallet } from "./ui";

type Navigate = (href: string) => void;

const isOffense = (v: unknown): v is OffenseId | null => v === null || v === "theft" || v === "estafa" || v === "noise";

async function classifyScenario(text: string): Promise<OffenseId | null> {
  try {
    const response = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.ok) {
      const { offense } = (await response.json()) as { offense?: unknown };
      if (isOffense(offense)) return offense;
    }
  } catch {
    // Offline: fall back to the local keyword matcher.
  }
  return classify(text);
}

// The story stays in sessionStorage and the POST body, never the URL.
async function startAssessment(text: string, navigate: Navigate) {
  const scenario = text.trim();
  clearAssessment();
  writeScenario(scenario);
  const offense = await classifyScenario(scenario);
  const id = Date.now().toString(36);
  navigate(offense ? `/assessment?o=${offense}&via=keyword&step=0&n=${id}` : `/assessment?u=1&n=${id}`);
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col justify-center px-page py-page">
      <div className="mx-auto w-full max-w-wide">
        <div className="text-center">
          <h1 className="text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Ano ang parusa?
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-base leading-relaxed text-muted sm:text-lg">
            Ilarawan ang nangyari sa simpleng salita. Ibibigay namin ang posibleng parusa, ang
            sipi sa batas, at ang susunod mong hakbang.
          </p>
        </div>

        <div className="mt-8">
          <ScenarioForm />
        </div>

        <div className="mt-block">
          <ExampleCards />
        </div>
      </div>
    </div>
  );
}

function ScenarioForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const submitted = useRef(false);
  const errorId = useId();
  const hintId = useId();

  // Reset the spinner when restored from the back/forward cache.
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Next.js keeps this page mounted when hidden; clear sent text but keep an unsent draft.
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

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !validate()) return;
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

const examples = [
  { text: "Nanakawan ako ng telepono sa jeep.", label: "Pagnanakaw", citation: "Art. 308", Icon: Phone },
  { text: "Hindi binayaran ang inutang sa akin.", label: "Estafa", citation: "Art. 315", Icon: Wallet },
  { text: "Sobrang ingay ng kapitbahay gabi-gabi.", label: "Ordinansa", citation: "Iloilo City", Icon: Speaker },
];

function ExampleCards() {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  // Same spinner reset as ScenarioForm.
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
      <h2 id="halimbawa-title" className="sr-only">
        Mga halimbawa
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {examples.map(({ text, label, citation, Icon }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => start(text)}
              disabled={pending !== null}
              aria-busy={pending === text}
              className="group flex h-full w-full gap-4 rounded-2xl border border-line bg-surface p-inset text-left transition-colors hover:border-navy/50 disabled:cursor-wait sm:flex-col sm:gap-0 sm:p-card"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                {pending === text ? <Spinner /> : <Icon className="h-5 w-5" />}
              </span>
              <span className="sm:mt-4">
                <span className="block font-semibold text-ink">{label}</span>
                <span className="mt-1 block text-sm leading-snug text-muted">{text}</span>
                <span className="mt-3 block font-mono text-xs text-subtle group-hover:text-navy">
                  {citation} →
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
