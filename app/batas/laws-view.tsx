"use client";

import Link from "next/link";
import { useState } from "react";
import { offenseList } from "../_lib/assessment/offenses";
import type { OffenseId } from "../_lib/assessment/types";
import { lawTextRefs } from "../_lib/law-text";
import { FullText } from "../components/FullText";
import { useLanguage } from "../i18n";
import {
  ArrowRight,
  container,
  External,
  h2Class,
  Info,
  offenseSources,
  page,
  PageHeader,
  Phone,
  primaryButton,
  site,
  Speaker,
  subheadClass,
  Wallet,
} from "../ui";

const icons = { theft: Phone, estafa: Wallet, noise: Speaker };

// The articles the engine applies to each offense (engine.ts: theft checks Arts. 332, 310 and 309
// on top of Art. 308; estafa uses Art. 315). Only articles with stored text in law-text.ts are shown.
const relatedArticles: Record<OffenseId, string> = {
  theft: "Art. 308, Art. 309, Art. 310, Art. 332",
  estafa: "Art. 315",
  noise: "",
};

/* Surfaces: canvas < card < inset. */
const card = "rounded-2xl border border-surface-card-line bg-surface-card shadow-card";
const inset = "rounded-xl border border-surface-inset-line bg-surface-inset";

type Filter = OffenseId | "all";

// Each source once, in the order the offenses list them.
const allSources = [...new Map(Object.values(offenseSources).flat().map((s) => [s.url, s])).values()];

export function LawsView() {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");

  const shown = offenseList.filter((o) => filter === "all" || o.id === filter);
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: t.laws.filterAll },
    ...offenseList.map((o) => ({ id: o.id, label: `${t.laws.short[o.id]} · ${o.ref}` })),
  ];

  return (
    <div className={`${page} bg-canvas!`}>
      <div className={`${container} space-y-10`}>
        <PageHeader kicker={t.laws.eyebrow} title={t.laws.title} lead={t.laws.intro} />

        <section id="saklaw" aria-labelledby="saklaw-title" className="scroll-mt-24 space-y-5 border-t border-surface-divider pt-10">
          <h2 id="saklaw-title" className={h2Class}>
            {t.laws.covered}
          </h2>

          <div role="group" aria-label={t.laws.filterLabel} className="flex flex-wrap gap-2">
            {chips.map((c) => {
              const active = filter === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(c.id)}
                  className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "border-nav-accent bg-nav-accent text-canvas"
                      : "border-surface-inset-line bg-surface-pill text-surface-pill-text hover:bg-surface-bar-hover hover:text-nav-text"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-nav-muted">{t.laws.exampleNote}</p>

          <div className="space-y-6">
            {shown.map((o) => {
              const texts = lawTextRefs(relatedArticles[o.id]);
              const Icon = icons[o.id];
              return (
                <article
                  key={o.id}
                  id={o.id}
                  aria-labelledby={`${o.id}-title`}
                  className={`${card} grid scroll-mt-24 gap-8 p-5 md:p-8 lg:grid-cols-2 lg:gap-0`}
                >
                  <div className="min-w-0 lg:pr-8">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold-line bg-gold-soft text-nav-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 id={`${o.id}-title`} className="font-display text-2xl font-bold leading-tight text-nav-text">
                          {o.name[lang]}
                        </h3>
                        <p className="text-base font-medium text-nav-accent">{o.ref}</p>
                      </div>
                    </div>
                    <h4 className={`${subheadClass} mt-7`}>{t.results.whatLawSays}</h4>
                    <p className="mt-2 text-[17px] leading-relaxed text-nav-text">{o.definition[lang]}</p>
                    <p className={`${inset} mt-5 px-4 py-3.5 text-base leading-relaxed text-nav-text`}>
                      <span className="font-semibold">{t.laws.example}</span> {t.home.exampleCards[o.id].text}
                    </p>
                  </div>

                  <div className="min-w-0 border-t border-surface-divider pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                    {texts.length > 0 ? (
                      <>
                        <h4 className={subheadClass}>{t.laws.provisions}</h4>
                        <div className="mt-3 space-y-2">
                          {texts.map((ref) => (
                            <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} tone="card" />
                          ))}
                        </div>
                      </>
                    ) : (
                      <div role="status" className="rounded-xl border border-gold-line bg-gold-surface p-5">
                        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-nav-accent">
                          <Info className="h-4 w-4 shrink-0" />
                          {t.laws.pendingTitle}
                        </p>
                        <p className="mt-3 text-base leading-relaxed text-nav-text">{t.laws.ordinancePending}</p>
                        <p className="mt-3 border-t border-gold-line pt-3 text-sm leading-relaxed text-nav-muted">
                          {t.laws.localCoverage(site.coverage.city)}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="sanggunian-title" className="space-y-4">
          <h2 id="sanggunian-title" className={subheadClass}>
            {t.laws.officialSources}
          </h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {allSources.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`${inset} group flex h-full items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-surface-bar-hover`}
                >
                  <span>
                    <span className="block font-semibold text-nav-accent group-hover:underline">{s.title}</span>
                    <span className="block text-nav-muted">
                      {t.results.fullTextAt} {s.detail}
                    </span>
                  </span>
                  <External className="h-4 w-4 shrink-0 text-nav-muted transition-colors group-hover:text-nav-accent" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <aside className={`${card} flex flex-col gap-4 border-l-[3px] border-l-nav-accent p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:p-6`}>
          <p className="max-w-2xl text-base leading-relaxed text-nav-text">{t.guide.noNeedToKnow}</p>
          <Link href="/" className={`${primaryButton} h-11 shrink-0 self-start border border-nav-accent px-5 text-canvas! md:self-auto`}>
            {t.home.describe} <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
