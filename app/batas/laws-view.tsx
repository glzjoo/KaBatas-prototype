"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { assistance, offenseList } from "../_lib/assessment/offenses";
import { formatDate } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import { ArrowRight, Check, External, Info, offenseSources, site } from "../ui";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <h2 id={`${id}-title`} className="mb-4 text-lg font-semibold tracking-tight text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LawsView() {
  const { lang, t } = useLanguage();
  return (
    <div className="@container flex-1 px-page py-page">
      <div className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="min-w-0">
          <header>
            <p className="text-[13px] font-medium text-navy">{t.laws.eyebrow}</p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{t.laws.title}</h1>
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{t.laws.intro}</p>
          </header>

          <div className="mt-section space-y-section">
            <Section id="paano" title={t.guide.howItWorks}>
              <ol className="grid gap-4 @split:grid-cols-3">
                {t.guide.steps.map((s, i) => (
                  <li key={s.title} className="flex gap-3 rounded-2xl border border-line bg-surface p-inset">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-tint text-xs font-medium text-navy">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[15px] font-medium text-ink">{s.title}</span>
                      <span className="mt-1 block text-sm leading-snug text-muted">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{t.laws.rulesNote}</p>
            </Section>

            <Section id="saklaw" title={t.laws.covered}>
              <ul className="space-y-4">
                {offenseList.map((o) => {
                  const refs = offenseSources[o.id];
                  return (
                    <li key={o.id} id={o.id} className="scroll-mt-6 rounded-2xl border border-line bg-surface p-card">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="text-[17px] font-semibold text-ink">
                          {o.name[lang]} <span className="font-mono text-xs font-normal text-subtle">{o.ref}</span>
                        </h3>
                        <Link
                          href={`/assessment?o=${o.id}&via=manual&step=0`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline"
                        >
                          {t.laws.start} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink">{o.definition[lang]}</p>
                      <p className="mt-1 max-w-2xl text-sm text-muted">
                        {t.laws.example} {o.description}
                      </p>

                      {refs.length > 0 ? (
                        <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
                          {refs.map((s) => (
                            <li key={s.url}>
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-between gap-4 px-inset py-3 text-sm transition-colors hover:bg-paper"
                              >
                                <span>
                                  <span className="block font-medium text-navy">{s.title}</span>
                                  <span className="block text-[13px] text-subtle">
                                    {t.results.fullTextAt} {s.detail}
                                  </span>
                                </span>
                                <External className="h-4 w-4 shrink-0 text-subtle" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-4 flex gap-2 border-l-2 border-gold pl-3 text-[13px] leading-relaxed text-muted">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                          {t.laws.ordinancePending}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Section>

            <Section id="tungkol" title={t.laws.about}>
              <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
                <span className="font-medium text-ink">{t.site.disclaimer}.</span> {t.guide.reminderBody}{" "}
                {t.site.consultLawyer}
              </p>
              <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
                {[assistance.pao, assistance.ibp].map((a) => (
                  <li key={a.title} className="flex flex-col gap-1 px-inset py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <span>
                      <span className="block text-sm font-medium text-ink">{a.title}</span>
                      <span className="block text-[13px] text-muted">{a.detail}</span>
                    </span>
                    <a
                      href={a.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-sm text-navy hover:underline"
                    >
                      {a.hrefLabel} <External className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>

        <aside aria-label={t.laws.dataStatus} className="min-w-0">
          <div id="pagsusuri" className="scroll-mt-6 rounded-2xl border border-line bg-surface p-card">
            <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">{t.laws.dataStatus}</p>
            <p className="mt-4 flex items-center gap-2 text-[15px] font-medium text-ink">
              {site.lawyerReviewed ? (
                <Check className="h-4 w-4 shrink-0 text-navy" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-gold" />
              )}
              {site.lawyerReviewed ? t.guide.lawyerReviewed : t.guide.notLawyerReviewed}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {site.lawyerReviewed ? t.laws.reviewedBody : t.results.provisionalBody}
            </p>
            <p className="mt-4 border-t border-line pt-4 font-mono text-xs text-subtle">
              {t.site.lastUpdated}: {formatDate(site.lastUpdated, lang)}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
