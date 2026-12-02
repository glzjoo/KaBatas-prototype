"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { offenseList } from "../_lib/assessment/offenses";
import type { OffenseId } from "../_lib/assessment/types";
import { lawTextRefs } from "../_lib/law-text";
import { FullText } from "../components/FullText";
import { useLanguage } from "../i18n";
import {
  ArrowRight,
  Close,
  container,
  External,
  h2Class,
  Info,
  offenseSources,
  page,
  PageHeader,
  Phone,
  primaryButton,
  Search,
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

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

type Filter = OffenseId | "all";

export function LawsView() {
  const { lang, t } = useLanguage();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const entries = offenseList.map((o) => ({
    o,
    texts: lawTextRefs(relatedArticles[o.id]),
    example: t.home.exampleCards[o.id].text,
  }));
  const q = normalize(query.trim());
  const shown = entries.filter(
    ({ o, texts, example }) =>
      (filter === "all" || o.id === filter) &&
      (!q ||
        normalize(
          [
            ...Object.values(o.name),
            o.ref,
            o.definition[lang],
            example,
            ...texts.map((r) => `Art. ${r.article} article ${r.article}`),
            ...offenseSources[o.id].map((s) => s.title),
          ].join(" "),
        ).includes(q)),
  );
  const reset = () => {
    setQuery("");
    setFilter("all");
  };

  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: t.laws.filterAll },
    ...offenseList.map((o) => ({ id: o.id, label: `${t.laws.short[o.id]} · ${o.ref}` })),
  ];

  return (
    <div className={`${page} bg-canvas!`}>
      <div className={`${container} space-y-10`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-12">
          <PageHeader kicker={t.laws.eyebrow} title={t.laws.title} lead={t.laws.intro} />
          <aside className={`${card} border-l-[3px] border-l-nav-accent p-5 md:p-6`}>
            <p className="text-base leading-relaxed text-nav-text">{t.guide.noNeedToKnow}</p>
            <Link href="/" className={`${primaryButton} mt-4 h-11 border border-nav-accent px-5 text-canvas!`}>
              {t.home.describe} <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>

        <section id="saklaw" aria-labelledby="saklaw-title" className="scroll-mt-24 space-y-6 border-t border-surface-divider pt-10">
          <h2 id="saklaw-title" className={h2Class}>
            {t.laws.covered}
          </h2>

          <div className={`${card} space-y-4 p-4 md:p-5`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-6">
              <div className="min-w-0 flex-1">
                <label htmlFor={searchId} className="block text-sm text-nav-muted">
                  {t.laws.searchLabel}
                </label>
                <div className="relative mt-2">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-muted" />
                  <input
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                    placeholder={t.laws.searchPlaceholder}
                    className={`${inset} h-12 w-full pr-12 pl-11 text-base text-nav-text transition-colors placeholder:text-nav-muted/70 focus:border-nav-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label={t.laws.clearSearch}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-nav-muted transition-colors hover:bg-surface-bar-hover hover:text-nav-text"
                    >
                      <Close className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <p aria-live="polite" className="shrink-0 text-sm text-nav-muted md:pb-3">
                {t.laws.resultCount(shown.length, entries.length)}
              </p>
            </div>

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
          </div>

          {shown.length === 0 ? (
            <div className={`${card} flex flex-col items-start gap-4 p-6 md:p-8`}>
              <p className="text-base text-nav-muted">{t.laws.noMatch}</p>
              <button
                type="button"
                onClick={reset}
                className={`${inset} inline-flex h-11 items-center px-5 text-sm font-semibold text-nav-text transition-colors hover:bg-surface-bar-hover`}
              >
                {t.laws.resetFilters}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {shown.map(({ o, texts, example }) => {
                const refs = offenseSources[o.id];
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
                      <div className={`${inset} mt-5 px-4 py-3.5`}>
                        <p className="text-base leading-relaxed text-nav-text">
                          <span className="font-semibold">{t.laws.example}</span> {example}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-nav-muted">{t.laws.exampleNote}</p>
                      </div>
                    </div>

                    <div className="min-w-0 space-y-6 border-t border-surface-divider pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                      {texts.length > 0 && (
                        <div>
                          <h4 className={subheadClass}>{t.laws.provisions}</h4>
                          <div className="mt-3 space-y-2">
                            {texts.map((ref) => (
                              <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} tone="card" />
                            ))}
                          </div>
                        </div>
                      )}
                      {refs.length > 0 ? (
                        <div>
                          <h4 className={subheadClass}>{t.laws.officialSources}</h4>
                          <ul className="mt-3 space-y-2">
                            {refs.map((s) => (
                              <li key={s.url}>
                                <a
                                  href={s.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`${inset} group flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-surface-bar-hover`}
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
                        </div>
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
          )}
        </section>
      </div>
    </div>
  );
}
