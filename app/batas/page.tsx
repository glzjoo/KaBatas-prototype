import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, External, Info } from "../_components/icons";
import { assistance, offenseList } from "../_lib/assessment/offenses";
import { howItWorks, offenseSources } from "../_lib/guide";
import { site } from "../_lib/site";

export const metadata: Metadata = { title: "Mga batas — KaBatas" };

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

export default function LawsPage() {
  return (
    <div className="@container flex-1 px-page py-page">
      <div className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="min-w-0">
          <header>
            <p className="text-[13px] font-medium text-navy">Mga batas at ordinansa</p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Ano ang saklaw ng KaBatas</h1>
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">
              Ang mga kasong kayang suriin ng KaBatas, ang mga batas na pinagbabatayan nito, at kung paano
              nakukuha ang posibleng parusa.
            </p>
          </header>

          <div className="mt-section space-y-section">
            <Section id="paano" title="Paano ito gumagana">
              <ol className="grid gap-4 @split:grid-cols-3">
                {howItWorks.map((s, i) => (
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
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                Ang saklaw ng parusa ay kinakalkula ng mga nakasulat na patakaran mula sa teksto ng batas, hindi ng AI:
                pareho ang sagot, pareho ang resulta.
              </p>
            </Section>

            <Section id="saklaw" title="Mga saklaw na kaso">
              <ul className="space-y-4">
                {offenseList.map((o) => {
                  const refs = offenseSources[o.id];
                  return (
                    <li key={o.id} id={o.id} className="scroll-mt-6 rounded-2xl border border-line bg-surface p-card">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="text-[17px] font-semibold text-ink">
                          {o.name.fil} <span className="font-mono text-xs font-normal text-subtle">{o.ref}</span>
                        </h3>
                        <Link
                          href={`/assessment?o=${o.id}&via=manual&step=0`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline"
                        >
                          Simulan ang pagsusuri <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink">{o.definition.fil}</p>
                      <p className="mt-1 max-w-2xl text-sm text-muted">Halimbawa: {o.description}</p>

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
                                  <span className="block text-[13px] text-subtle">Buong teksto sa {s.detail}</span>
                                </span>
                                <External className="h-4 w-4 shrink-0 text-subtle" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-4 flex gap-2 border-l-2 border-gold pl-3 text-[13px] leading-relaxed text-muted">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                          Hinihintay pa ang beripikadong teksto ng ordinansa, kaya hindi pa namin ipinapakita ang multa o
                          parusa para rito.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Section>

            <Section id="tungkol" title="Tungkol sa KaBatas">
              <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
                <span className="font-medium text-ink">{site.disclaimer}.</span> Ipinapakita namin ang parusang
                itinakda ng batas. Ang aktwal na hatol ay nakadepende sa korte, sa ebidensya, at sa mga pangyayari.
                Kumonsulta sa abogado para sa inyong sitwasyon.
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

        <aside aria-label="Katayuan ng datos" className="min-w-0">
          <div id="pagsusuri" className="scroll-mt-6 rounded-2xl border border-line bg-surface p-card">
            <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">Katayuan ng datos</p>
            <p className="mt-4 flex items-center gap-2 text-[15px] font-medium text-ink">
              {site.lawyerReviewed ? (
                <Check className="h-4 w-4 shrink-0 text-navy" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-gold" />
              )}
              {site.lawyerReviewed ? "Sinuri ng abogado" : "Hindi pa sinusuri ng abogado"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {site.lawyerReviewed
                ? "Sinuri ng abogado ang mga halaga at parusa sa datos na ito."
                : "Kinopya ang mga halaga at parusa mula sa opisyal na teksto ng batas, pero hindi pa ito sinusuri ng abogado."}
            </p>
            <p className="mt-4 border-t border-line pt-4 font-mono text-xs text-subtle">
              Huling update ng datos: {site.lastUpdated}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
