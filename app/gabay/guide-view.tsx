"use client";

import { assistance } from "../_lib/assessment/offenses";
import { formatDate } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import { Check, External, Info, site } from "../ui";

const card = "rounded-xl border border-nav-line bg-nav-hover p-6";

export function GuideView() {
  const { lang, t } = useLanguage();
  return (
    <div className="flex-1 bg-nav-bg py-10 text-nav-text md:py-12 [&_:focus-visible]:outline-nav-accent!">
      <div className="mx-auto w-full max-w-[1600px] space-y-8 px-6 md:px-10 lg:px-16">
        <header>
          <p className="text-sm font-medium uppercase tracking-wider text-nav-accent">KaBatas</p>
          <h1 className="mt-3 font-display text-[32px] font-bold leading-tight md:text-5xl">{t.guide.title}</h1>
        </header>

        <section id="paano" aria-labelledby="paano-title" className={`scroll-mt-24 ${card}`}>
          <h2 id="paano-title" className="font-display text-2xl font-bold leading-tight md:text-[28px]">
            {t.guide.howItWorks}
          </h2>
          <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.guide.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#30291E] font-semibold text-nav-accent">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold text-nav-text">{s.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-nav-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-nav-muted">{t.laws.rulesNote}</p>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <aside
            id="pagsusuri"
            aria-label={t.laws.dataStatus}
            className="scroll-mt-24 rounded-xl border border-[#51432C] bg-[#242017] p-6"
          >
            <p className="text-sm font-medium uppercase tracking-wider text-nav-accent">{t.laws.dataStatus}</p>
            <p className="mt-3 flex items-start gap-3 font-display text-2xl font-bold leading-tight text-nav-text md:text-[28px]">
              {site.lawyerReviewed ? (
                <Check className="mt-1.5 h-5 w-5 shrink-0 text-nav-accent" />
              ) : (
                <Info className="mt-1.5 h-5 w-5 shrink-0 text-nav-accent" />
              )}
              {site.lawyerReviewed ? t.guide.lawyerReviewed : t.guide.notLawyerReviewed}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-nav-muted">
              {site.lawyerReviewed ? t.laws.reviewedBody : t.results.provisionalBody}
            </p>
            <p className="mt-4 border-t border-[#51432C] pt-4 font-mono text-xs text-nav-muted">
              {t.site.lastUpdated}: {formatDate(site.lastUpdated, lang)}
            </p>
          </aside>

          <section id="tungkol" aria-labelledby="tungkol-title" className={`scroll-mt-24 ${card}`}>
            <h2 id="tungkol-title" className="font-display text-xl font-bold text-nav-text">
              {t.results.freeLegalHelp}
            </h2>
            <ul className="mt-4 divide-y divide-nav-line">
              {[assistance.pao, assistance.ibp].map((a) => (
                <li key={a.title} className="py-3 first:pt-0">
                  <span className="block text-sm font-semibold text-nav-text">{a.title}</span>
                  <span className="mt-0.5 block text-[13px] text-nav-muted">{a.detail}</span>
                  <a
                    href={a.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent hover:underline"
                  >
                    {a.hrefLabel} <External className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-nav-line pt-4 text-[13px] leading-relaxed text-nav-muted">
              <span className="font-medium text-nav-text">{t.site.disclaimer}.</span> {t.guide.reminderBody}{" "}
              {t.site.consultLawyer}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
