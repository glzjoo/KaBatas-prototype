"use client";

import Link from "next/link";
import { offenseList } from "../_lib/assessment/offenses";
import { useLanguage } from "../i18n";
import { ArrowRight, External, Info, offenseSources, Phone, Speaker, Wallet } from "../ui";

const icons = { theft: Phone, estafa: Wallet, noise: Speaker };

export function LawsView() {
  const { lang, t } = useLanguage();
  return (
    <div className="flex-1 bg-nav-bg py-10 text-nav-text md:py-12 [&_:focus-visible]:outline-nav-accent!">
      <div className="mx-auto w-full max-w-[1600px] space-y-8 px-6 md:px-10 lg:px-16">
        <header>
          <p className="text-sm font-medium uppercase tracking-wider text-nav-accent">{t.laws.eyebrow}</p>
          <h1 className="mt-3 font-display text-[32px] font-bold leading-tight md:text-5xl">{t.laws.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-nav-muted">{t.laws.intro}</p>
        </header>

        <section id="saklaw" aria-labelledby="saklaw-title" className="scroll-mt-24">
          <h2 id="saklaw-title" className="font-display text-2xl font-bold leading-tight md:text-[32px]">
            {t.laws.covered}
          </h2>

          <div className="mt-6">
            <ul className="flex flex-col gap-4">
              {offenseList.map((o) => {
                const refs = offenseSources[o.id];
                const Icon = icons[o.id];
                return (
                  <li
                    key={o.id}
                    id={o.id}
                    className="flex scroll-mt-24 items-center gap-5 rounded-xl border border-nav-line bg-nav-hover p-5 transition-colors duration-150 hover:border-nav-accent"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center self-start rounded-lg bg-[#30291E] text-nav-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-bold text-nav-text">{o.name[lang]}</h3>
                      <p className="mt-0.5 text-sm font-medium text-nav-accent">{o.ref}</p>
                      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-nav-muted">{o.definition[lang]}</p>
                      <p className="mt-1 max-w-2xl text-sm text-nav-muted">
                        {t.laws.example} {o.description}
                      </p>

                      {refs.length > 0 ? (
                        <ul className="mt-4 divide-y divide-nav-line overflow-hidden rounded-lg border border-nav-line">
                          {refs.map((s) => (
                            <li key={s.url}>
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noreferrer"
                                className="group flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors duration-150 hover:bg-nav-bg"
                              >
                                <span>
                                  <span className="block font-semibold text-nav-accent group-hover:underline">{s.title}</span>
                                  <span className="block text-[13px] text-nav-muted">
                                    {t.results.fullTextAt} {s.detail}
                                  </span>
                                </span>
                                <External className="h-4 w-4 shrink-0 text-nav-accent" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-4 flex gap-2 rounded-lg border border-[#51432C] bg-[#242017] px-4 py-3 text-[13px] leading-relaxed text-nav-muted">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-nav-accent" />
                          {t.laws.ordinancePending}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/assessment?o=${o.id}&via=manual&step=0`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-nav-accent transition-colors duration-150 hover:bg-nav-bg"
                    >
                      <span className="sr-only">
                        {t.laws.start}: {o.name[lang]}
                      </span>
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </li>
                );
              })}
            </ul>

          </div>
        </section>
      </div>
    </div>
  );
}
