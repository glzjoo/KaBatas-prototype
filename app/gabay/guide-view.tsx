"use client";

import Link from "next/link";
import { assistance } from "../_lib/assessment/offenses";
import { formatDate } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import {
  ArrowRight,
  ChevronDown,
  container,
  External,
  h2Class,
  lawsHref,
  page,
  PageHeader,
  primaryButton,
  site,
  surfaceCard,
  surfaceInset,
} from "../ui";


export function GuideView() {
  const { lang, t } = useLanguage();
  const g = t.guide;
  // The three short steps, each with the detailed steps it covers folded underneath.
  const steps = g.steps.map((step, i) => ({
    ...step,
    details: i < 2 ? [g.howTo[i]] : g.howTo.slice(2),
    link: [{ href: "/", label: t.nav.newQuestion }, null, { href: lawsHref.page, label: t.nav.laws }][i],
  }));

  return (
    <div className={`${page} bg-canvas!`}>
      <div className={`${container} space-y-7 sm:space-y-8`}>
        <PageHeader kicker="KaBatas" title={g.title} lead={g.lead} />

        <section id="paano" aria-labelledby="paano-title" className="scroll-mt-5 space-y-4 border-t border-surface-divider pt-6">
          <div className="max-w-3xl">
            <h2 id="paano-title" className={h2Class}>
              {g.howToTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-nav-muted">{g.similarDiffers}</p>
          </div>
          <ol className="grid items-start gap-4 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className={`${surfaceCard} py-5 px-4 sm:px-6 lg:px-8 md:py-6`}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-sm font-semibold text-nav-accent">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold leading-snug text-nav-text">{step.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-nav-muted">{step.body}</p>
                {step.link && (
                  <Link href={step.link.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent hover:underline">
                    {step.link.label} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <details className="group mt-4 border-t border-surface-divider pt-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-nav-muted hover:text-nav-text [&::-webkit-details-marker]:hidden">
                    {g.moreDetails}
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="mt-3 space-y-3">
                    {step.details.map((d) => (
                      <div key={d.title} className={`${surfaceInset} px-4 py-3`}>
                        {step.details.length > 1 && <p className="text-sm font-semibold text-nav-text">{d.title}</p>}
                        <p className="text-sm leading-relaxed text-nav-text">{d.body}</p>
                        {"tip" in d && <p className="mt-1 text-sm leading-relaxed text-nav-muted">{d.tip}</p>}
                      </div>
                    ))}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-6">
          <section id="tandaan" aria-labelledby="tandaan-title" className="scroll-mt-24 space-y-4">
            <h2 id="tandaan-title" className={h2Class}>
              {g.rememberTitle}
            </h2>
            <ul className={`${surfaceCard} space-y-3 py-5 px-4 sm:px-6 lg:px-8 md:py-6`}>
              {g.limits.map((l) => (
                <li key={l} className="flex gap-3 text-base leading-relaxed text-nav-text">
                  <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-nav-accent" />
                  {l}
                </li>
              ))}
            </ul>
          </section>

          <section id="tulong" aria-labelledby="tulong-title" className="scroll-mt-24 space-y-4">
            <h2 id="tulong-title" className={h2Class}>
              {t.results.freeLegalHelp}
            </h2>
            <div className={`${surfaceCard} space-y-3 py-5 px-4 sm:px-6 lg:px-8 md:py-6`}>
              {[assistance.pao, assistance.ibp].map((a) => (
                <a
                  key={a.title}
                  href={a.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${surfaceInset} group flex items-start justify-between gap-4 px-4 py-3 transition-colors hover:bg-surface-bar-hover`}
                >
                  <span>
                    <span className="block text-base font-semibold text-nav-text">{a.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-nav-muted">{a.detail}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent group-hover:underline">
                      {a.hrefLabel}
                    </span>
                  </span>
                  <External className="mt-1 h-4 w-4 shrink-0 text-nav-muted transition-colors group-hover:text-nav-accent" />
                </a>
              ))}
              <p className="text-xs leading-relaxed text-nav-muted">{t.results.officialSitesOnly}</p>
            </div>
          </section>
        </div>

        <section id="datos" aria-labelledby="datos-title" className="scroll-mt-24 space-y-4">
          <h2 id="datos-title" className={h2Class}>
            {t.laws.dataStatus}
          </h2>
          <div className={`${surfaceCard} py-5 px-4 sm:px-6 lg:px-8 md:py-6`}>
            <p className="flex items-center gap-2 text-base font-semibold text-nav-text">
              <span aria-hidden className={`h-2 w-2 rounded-full ${site.lawyerReviewed ? "bg-nav-accent" : "bg-nav-muted"}`} />
              {site.lawyerReviewed ? g.lawyerReviewed : g.notLawyerReviewed}
            </p>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-nav-muted">
              {site.lawyerReviewed ? t.laws.reviewedBody : t.results.provisionalBody} {t.laws.rulesNote}
            </p>
            <p className="mt-4 max-w-none border-t border-surface-divider pt-3 text-sm text-nav-muted">
              {t.site.lastUpdated}: <span className="text-nav-text">{formatDate(site.lastUpdated, lang)}</span>
            </p>
          </div>
        </section>

        <aside className={`${surfaceCard} flex flex-col gap-4 border-l-[3px] border-l-nav-accent py-5 px-4 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between md:gap-8 md:py-6`}>
          <p className="max-w-2xl text-base leading-relaxed text-nav-text">{g.noNeedToKnow}</p>
          <Link href="/" className={`${primaryButton} h-11 shrink-0 self-start border border-nav-accent px-5 text-canvas! md:self-auto`}>
            {t.results.startAssessment} <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
