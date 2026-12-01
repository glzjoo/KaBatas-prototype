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
  container,
  External,
  h2Class,
  Info,
  offenseSources,
  page,
  PageHeader,
  Phone,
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

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function LawsView() {
  const { lang, t } = useLanguage();
  const searchId = useId();
  const [query, setQuery] = useState("");

  const entries = offenseList.map((o) => ({
    o,
    texts: lawTextRefs(relatedArticles[o.id]),
  }));
  const q = normalize(query.trim());
  const shown = q
    ? entries.filter(({ o, texts }) =>
        normalize(
          [
            ...Object.values(o.name),
            o.ref,
            o.definition[lang],
            o.description,
            ...texts.map((r) => `Art. ${r.article} article ${r.article}`),
            ...offenseSources[o.id].map((s) => s.title),
          ].join(" "),
        ).includes(q),
      )
    : entries;

  return (
    <div className={page}>
      <div className={`${container} space-y-8`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
          <PageHeader kicker={t.laws.eyebrow} title={t.laws.title} lead={t.laws.intro} />
          <div className="border-l-2 border-nav-accent pl-4">
            <p className="text-base leading-relaxed text-nav-text">{t.guide.noNeedToKnow}</p>
            <Link href="/" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent hover:underline">
              {t.home.describe} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <section id="saklaw" aria-labelledby="saklaw-title" className="scroll-mt-24 border-t border-nav-line pt-8">
          <h2 id="saklaw-title" className={h2Class}>
            {t.laws.covered}
          </h2>

          <div className="mt-5 flex flex-col gap-4 rounded-xl border border-nav-line bg-nav-hover p-4 md:flex-row md:items-end md:justify-between md:p-5">
            <div className="w-full md:max-w-md">
              <label htmlFor={searchId} className="block text-sm text-nav-muted">
                {t.laws.searchLabel}
              </label>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.laws.searchPlaceholder}
                className="mt-2 h-12 w-full rounded-lg border border-nav-line bg-nav-raised px-4 text-base text-nav-text transition-colors placeholder:text-nav-muted/70 focus:border-nav-accent focus:outline-none"
              />
            </div>
            {shown.length > 0 && (
              <nav aria-label={t.laws.covered}>
                <ul className="flex flex-wrap gap-2 md:justify-end">
                  {shown.map(({ o }) => (
                    <li key={o.id}>
                      <a
                        href={`#${o.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-nav-line px-3 py-1.5 text-sm text-nav-muted transition-colors duration-150 hover:border-nav-accent hover:text-nav-text"
                      >
                        {o.name[lang]} <span className="text-nav-accent">{o.ref}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          <p aria-live="polite" className={shown.length ? "sr-only" : "mt-6 text-[15px] text-nav-muted"}>
            {shown.length ? "" : t.laws.noMatch}
          </p>

          {shown.length > 0 && (
            <div className="mt-6 divide-y divide-nav-line">
              {shown.map(({ o, texts }) => {
                const refs = offenseSources[o.id];
                const Icon = icons[o.id];
                return (
                  <article
                    key={o.id}
                    id={o.id}
                    aria-labelledby={`${o.id}-title`}
                    className="grid scroll-mt-24 gap-6 py-8 lg:grid-cols-2 lg:gap-12"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-nav-accent">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <h3 id={`${o.id}-title`} className="font-display text-2xl font-bold leading-tight text-nav-text">
                            {o.name[lang]}
                          </h3>
                          <p className="text-base font-medium text-nav-accent">{o.ref}</p>
                        </div>
                      </div>
                      <h4 className={`${subheadClass} mt-6`}>{t.results.whatLawSays}</h4>
                      <p className="mt-2 text-[17px] leading-relaxed text-nav-text">{o.definition[lang]}</p>
                      <div className="mt-4 rounded-lg bg-nav-raised px-4 py-3">
                        <p className="text-[15px] leading-relaxed text-nav-text">
                          <span className="font-medium">{t.laws.example}</span> {o.description}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-nav-muted">{t.laws.exampleNote}</p>
                      </div>
                    </div>

                    <div className="min-w-0 space-y-6 lg:pt-1">
                      {texts.length > 0 && (
                        <div>
                          <h4 className={subheadClass}>{t.laws.provisions}</h4>
                          <div className="mt-2 space-y-2">
                            {texts.map((ref) => (
                              <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} />
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <h4 className={subheadClass}>{t.laws.officialSources}</h4>
                        {refs.length > 0 ? (
                          <ul className="mt-2 divide-y divide-nav-line border-y border-nav-line">
                            {refs.map((s) => (
                              <li key={s.url}>
                                <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-4 py-3 text-sm">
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
                        ) : (
                          <p className="mt-2 flex gap-2 text-[15px] leading-relaxed text-nav-muted">
                            <Info className="mt-1 h-4 w-4 shrink-0 text-nav-accent" />
                            {t.laws.ordinancePending}
                          </p>
                        )}
                      </div>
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
