"use client";

import Link from "next/link";
import { assistance } from "../_lib/assessment/offenses";
import { formatDate } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import {
  ArrowRight,
  container,
  External,
  h2Class,
  lawsHref,
  page,
  PageHeader,
  primaryButton,
  site,
} from "../ui";


export function GuideView() {
  const { lang, t } = useLanguage();
  const g = t.guide;
  const stepLinks = [
    { href: "/", label: t.nav.newQuestion },
    null,
    { href: lawsHref.page, label: t.nav.laws },
    null,
    null,
  ];
  const toc = [
    { id: "paano", label: g.howToTitle },
    { id: "tandaan", label: g.rememberTitle },
    { id: "tulong", label: t.results.freeLegalHelp },
    { id: "datos", label: t.laws.dataStatus },
  ];

  return (
    <div className={page}>
      <div className={`${container} space-y-8`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end lg:gap-12">
          <PageHeader kicker="KaBatas" title={g.title} lead={g.lead} />
          <nav aria-label={g.onThisPage}>
            <p className="text-sm text-nav-muted">{g.onThisPage}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {toc.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="inline-flex rounded-lg border border-nav-line px-3 py-1.5 text-sm text-nav-muted transition-colors duration-150 hover:border-nav-accent hover:text-nav-text"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <section
          id="paano"
          aria-labelledby="paano-title"
          className="grid scroll-mt-24 gap-8 border-t border-nav-line pt-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-12"
        >
          <div>
            <h2 id="paano-title" className={h2Class}>
              {g.howToTitle}
            </h2>
            <div className="mt-5 space-y-3 border-l-2 border-nav-accent pl-4">
              <p className="text-base font-medium leading-relaxed text-nav-text">{g.noNeedToKnow}</p>
              <p className="text-[15px] leading-relaxed text-nav-muted">{g.similarDiffers}</p>
            </div>
            <Link href="/" className={`${primaryButton} mt-6 w-full sm:w-auto`}>
              {t.results.startAssessment} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {g.howTo.map((s, i) => {
              const link = stepLinks[i];
              return (
                <li key={s.title} className="flex gap-4 border-t border-nav-line pt-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-sm font-semibold text-nav-accent">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold leading-snug text-nav-text">{s.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-nav-text">{s.body}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-nav-muted">{s.tip}</p>
                    {link && (
                      <Link href={link.href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent hover:underline">
                        {link.label} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="grid gap-8 border-t border-nav-line pt-8 lg:grid-cols-2 lg:gap-12">
          <section id="tandaan" aria-labelledby="tandaan-title" className="scroll-mt-24">
            <h2 id="tandaan-title" className={h2Class}>
              {g.rememberTitle}
            </h2>
            <ul className="mt-5 space-y-3 border-l-2 border-nav-accent pl-4">
              {g.limits.map((l) => (
                <li key={l} className="text-[17px] leading-relaxed text-nav-text">
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[15px] leading-relaxed text-nav-muted">{t.laws.rulesNote}</p>
          </section>

          <div className="space-y-8">
            <section id="tulong" aria-labelledby="tulong-title" className="scroll-mt-24">
              <h2 id="tulong-title" className={h2Class}>
                {t.results.freeLegalHelp}
              </h2>
              <ul className="mt-5 divide-y divide-nav-line border-y border-nav-line">
                {[assistance.pao, assistance.ibp].map((a) => (
                  <li key={a.title} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <span>
                      <span className="block text-base font-semibold text-nav-text">{a.title}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-nav-muted">{a.detail}</span>
                    </span>
                    <a
                      href={a.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-nav-accent hover:underline"
                    >
                      {a.hrefLabel} <External className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-nav-muted">{t.results.officialSitesOnly}</p>
            </section>

            <section id="datos" aria-labelledby="datos-title" className="scroll-mt-24 border-t border-nav-line pt-8">
              <h2 id="datos-title" className={h2Class}>
                {t.laws.dataStatus}
              </h2>
              <p className="mt-4 text-[17px] font-medium text-nav-text">
                {site.lawyerReviewed ? g.lawyerReviewed : g.notLawyerReviewed}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-nav-muted">
                {site.lawyerReviewed ? t.laws.reviewedBody : t.results.provisionalBody}
              </p>
              <p className="mt-3 text-sm text-nav-muted">
                {t.site.lastUpdated}: <span className="text-nav-text">{formatDate(site.lastUpdated, lang)}</span>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
