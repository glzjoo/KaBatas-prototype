"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { Phone, Speaker, Spinner, Wallet } from "./icons";
import { startAssessment } from "./start-assessment";

const examples = [
  { text: "Nanakawan ako ng telepono sa jeep.", label: "Pagnanakaw", citation: "Art. 308", Icon: Phone },
  { text: "Hindi binayaran ang inutang sa akin.", label: "Estafa", citation: "Art. 315", Icon: Wallet },
  { text: "Sobrang ingay ng kapitbahay gabi-gabi.", label: "Ordinansa", citation: "Iloilo City", Icon: Speaker },
];

export function ExampleCards() {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  // Like ScenarioForm: clear the spinner when the page is restored from the back/forward cache,
  // or when Next.js hides this page after navigating away.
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
