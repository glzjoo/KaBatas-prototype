"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { primaryButton, secondaryButton } from "../_components/button-styles";
import { Check, ChevronDown, External, Info } from "../_components/icons";
import { useStartNew } from "../_components/navigation";
import { formatDuration, formatRange } from "../_lib/assessment/format";
import { glossary, splitPenaltyTerms } from "../_lib/assessment/glossary";
import { nextStepsFor, roles, type Role } from "../_lib/assessment/next-steps";
import { assistance, offenses } from "../_lib/assessment/offenses";
import { readScenario, writeResult } from "../_lib/assessment/storage";
import type { Lang, NextStep, Result, Status } from "../_lib/assessment/types";
import { site } from "../_lib/site";

const languages: { id: Lang; label: string }[] = [
  { id: "fil", label: "Filipino" },
  { id: "en", label: "English" },
  { id: "hil", label: "Hiligaynon (borador)" },
];

const statusLabel: Record<Exclude<Status, "penalty" | "table">, string> = {
  civil: "Sibil na usapin",
  exempt: "Walang kriminal na pananagutan",
  "out-of-scope": "Wala pa sa aming datos",
  "pending-data": "Hinihintay ang beripikadong datos",
  unsupported: "Hindi pa kinakalkula ang parusa",
};

export function ResultsView({ result: r, query, editHref }: { result: Result; query: string; editHref: string }) {
  const [lang, setLang] = useState<Lang>("fil");
  const [role, setRole] = useState<Role>("general");
  const startNew = useStartNew();

  // Remember this result so the "Resulta" navigation item can return to it.
  useEffect(() => writeResult(query), [query]);

  // For an actual offense, lead with what the offense means. For redirects and non-criminal
  // outcomes the status note is the more accurate one-line summary.
  const hasRange = r.status === "penalty" || r.status === "table";
  const summary = hasRange ? offenses[r.offenseId].definition[lang] : r.statusNote;

  return (
    <div className="@container flex-1 px-page py-page">
      {/* Same workspace grid as the assessment: the result in the main column, sources and
          reasoning beside it (or below it when the page body is narrower than --container-split). */}
      <article className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] font-medium text-navy">Resulta ng pagsusuri</p>
              <Segmented label="Wika ng paliwanag" options={languages} value={lang} onChange={setLang} />
            </div>

            <h1 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {r.headline}
            </h1>
            <p lang={hasRange ? lang : "fil"} className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">
              {summary}
            </p>
            <p className="mt-3 text-[13px] text-subtle">
              <Term definition={glossary.provision}>Batayan</Term>: <span className="font-mono">{r.provision}</span>
            </p>

            <ScenarioQuote />

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={editHref} className={secondaryButton}>
                Baguhin ang sagot
              </Link>
              <button
                type="button"
                className={primaryButton}
                onClick={startNew}
              >
                Bagong pagsusuri
              </button>
            </div>

            {!site.lawyerReviewed && (
              <p className="mt-6 flex gap-2 border-l-2 border-gold pl-3 text-[13px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <span className="font-medium text-ink">Pansamantalang datos.</span> Kinopya ang mga halaga at parusa
                  mula sa opisyal na teksto ng batas, pero hindi pa ito sinusuri ng abogado.
                </span>
              </p>
            )}
          </header>

          <div className="mt-section space-y-section">
            <Section title="Posibleng parusa">
              <PenaltySummary r={r} />
              <UncertaintyPanel u={r.uncertainty} />
            </Section>

            <Section title="Ano ang ibig sabihin nito?">
              <p lang={lang} className="max-w-2xl text-[17px] leading-relaxed text-ink">
                {r.explain[lang]}
              </p>
            </Section>

            <Section title="Ano ang susunod mong gagawin?">
              <Segmented label="Sino ka sa sitwasyong ito?" showLabel options={roles} value={role} onChange={setRole} />
              <div className="mt-4">
                <Checklist key={role} steps={nextStepsFor(r, role)} />
              </div>
              <LegalHelp />
            </Section>
          </div>
        </div>

        <aside aria-label="Batayan ng resulta" className="min-w-0 space-y-section">
          <Section title="Mga pinagbatayang batas">
            <LegalSources r={r} />
          </Section>

          <Reasoning r={r} />
        </aside>
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-4 text-lg font-semibold tracking-tight text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

function PenaltySummary({ r }: { r: Result }) {
  if (r.status === "penalty" && r.penalty) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-card">
        <p className="text-[13px] text-subtle">
          <Term definition={glossary.statutory}>Parusang itinakda ng batas</Term> · posible, hindi tiyak
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[13px] text-muted">Pinakamababa</p>
            <p className="text-2xl font-semibold tracking-tight text-navy">{formatDuration(r.penalty.min)}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted">Pinakamataas</p>
            <p className="text-2xl font-semibold tracking-tight text-navy">{formatDuration(r.penalty.max)}</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-muted">na pagkakakulong</p>

        <p className="mt-4 text-sm text-ink">
          <span className="text-subtle">Tawag sa batas: </span>
          <PenaltyName name={r.penalty.name} />
        </p>

        <div className="mt-4 border-t border-line pt-4">
          <p className="text-[13px] text-subtle">Nakabatay ang saklaw na ito sa iyong mga sagot:</p>
          <AnswerList answers={r.answersUsed} />
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          Hindi ito ang tiyak na sentensya. Maaaring magbago ang aktwal na parusa dahil sa ebidensya at sa mga
          pangyayaring hindi pa naitanong dito.
        </p>
      </div>
    );
  }

  if (r.status === "table" && r.table) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <p className="px-card pt-card text-[15px] text-ink">
          Hindi mo alam ang halaga, kaya narito ang lahat ng{" "}
          <Term definition={glossary.statutory}>saklaw na itinakda ng batas</Term>. Posible, hindi tiyak.
        </p>
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {r.table.map((t) => (
            <li key={t.label} className="grid gap-1 px-card py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <span className="font-mono text-[13px] text-ink">{t.label}</span>
              <span className="text-sm text-ink">
                {formatRange(t.min, t.max)}
                <span className="block text-[13px] text-muted">
                  <PenaltyName name={t.penaltyName} />
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-line px-card py-4">
          <p className="text-[13px] text-subtle">Nakabatay ito sa iyong mga sagot:</p>
          <AnswerList answers={r.answersUsed} />
        </div>
      </div>
    );
  }

  const label = statusLabel[r.status as keyof typeof statusLabel];
  return (
    <div className="rounded-2xl border border-line bg-surface p-card">
      <p className="text-[15px] font-medium text-ink">{label}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-muted">
        {r.status === "unsupported"
          ? "Natukoy ang posibleng paglabag, pero hindi pa kayang kalkulahin ng aming mga patakaran ang parusa nito. Hindi kami maglalagay ng tantiyang hindi nakabatay sa beripikadong patakaran."
          : r.status === "out-of-scope" || r.status === "pending-data"
            ? "Hindi kami nagpapakita ng parusang wala sa beripikadong datos, para hindi ka maligaw ng hula."
            : "Walang kinakalkulang parusang pagkakakulong para rito."}
      </p>
      <div className="mt-4 border-t border-line pt-4">
        <p className="text-[13px] text-subtle">Nakabatay ito sa iyong mga sagot:</p>
        <AnswerList answers={r.answersUsed} />
      </div>
    </div>
  );
}

/**
 * Why this result isn't final, in three separate groups: facts the user didn't know, calculations
 * the rules don't do, and interpretations no lawyer has reviewed yet.
 */
function UncertaintyPanel({ u }: { u: Result["uncertainty"] }) {
  if (u.missing.length + u.unsupported.length + u.review.length === 0) return null;
  return (
    <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
      {u.missing.length > 0 && (
        <div className="p-card">
          <p className="text-[15px] font-medium text-ink">Kondisyonal ang resultang ito</p>
          <p className="mt-1 text-[13px] text-muted">Hindi mo pa alam ang mga ito, at maaari nilang baguhin ang resulta:</p>
          <ul className="mt-3 space-y-3">
            {u.missing.map((m) => (
              <li key={m.fact} className="text-sm">
                <span className="block font-medium text-ink">{m.fact}</span>
                <span className="block max-w-2xl leading-relaxed text-muted">{m.effect}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {u.unsupported.length > 0 && (
        <div className="p-card">
          <p className="text-[15px] font-medium text-ink">Hindi pa kinakalkula ng sistema</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted marker:text-subtle">
            {u.unsupported.map((x) => (
              <li key={x} className="max-w-2xl">
                {x}
              </li>
            ))}
          </ul>
        </div>
      )}
      {u.review.length > 0 && (
        <div className="p-card">
          <p className="flex items-center gap-2 text-[15px] font-medium text-ink">
            <Info className="h-4 w-4 shrink-0 text-gold" />
            Kailangang suriin ng abogado
          </p>
          <p className="mt-1 text-[13px] text-muted">
            Ginamit dito ang mga interpretasyong ito, pero hindi pa sinusuri ng kwalipikadong abogado:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted marker:text-subtle">
            {u.review.map((x) => (
              <li key={x} className="max-w-2xl">
                {x}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AnswerList({ answers }: { answers: Result["answersUsed"] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {answers.map((a) => (
        <li key={a.question}>
          <span className="text-muted">{a.question}:</span> <span className="text-ink">{a.answer}</span>
        </li>
      ))}
    </ul>
  );
}

function PenaltyName({ name }: { name: string }) {
  return (
    <>
      {splitPenaltyTerms(name).map((part, i) =>
        typeof part === "string" ? (
          <span key={i}>{part}</span>
        ) : (
          <Term key={i} definition={`${glossary[part.term]} ${glossary.periods}`}>
            {part.text}
          </Term>
        ),
      )}
    </>
  );
}

function LegalHelp() {
  return (
    <div className="mt-6 rounded-xl border border-line bg-surface">
      <p className="border-b border-line px-inset py-2 text-[13px] font-medium text-ink">Libreng tulong legal</p>
      <ul className="divide-y divide-line">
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
      <p className="border-t border-line px-inset py-2 text-xs text-subtle">
        Opisyal na website lang ang nakalista; walang numero ng telepono hangga&apos;t hindi nabeberipika.
      </p>
    </div>
  );
}

function LegalSources({ r }: { r: Result }) {
  const { law, article, amendment, sources } = r.legalBasis;
  return (
    <>
      <p className="text-[15px] leading-relaxed text-ink">
        {article} — {law}
        {amendment && (
          <>
            , ayon sa{" "}
            {amendment.startsWith("RA 10951") ? <Term definition={glossary["RA 10951"]}>{amendment}</Term> : amendment}
          </>
        )}
        .
      </p>
      {sources.length > 0 ? (
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {sources.map((s) => (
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
        <p className="mt-2 text-sm text-muted">Wala pang beripikadong sanggunian para rito.</p>
      )}
    </>
  );
}

function Reasoning({ r }: { r: Result }) {
  return (
    <details className="group rounded-2xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-card py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold text-ink">Paano namin nakuha ito</span>
          <span className="block text-[13px] text-subtle">Limang hakbang · mga nakasulat na patakaran, hindi AI</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-subtle transition-transform group-open:rotate-180" />
      </summary>
      <ol className="border-t border-line p-card">
        <Step n={1} title="Natukoy na paglabag">
          {r.offenseName.fil} — {r.via === "keyword" ? "mula sa mga salita sa iyong paglalarawan" : "pinili mo"}.
        </Step>
        <Step n={2} title="Mga sagot na ginamit">
          <AnswerList answers={r.answersUsed} />
        </Step>
        <Step n={3} title="Mga kondisyong legal">
          <ul className="list-disc space-y-1 pl-4 marker:text-subtle">
            {r.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Step>
        <Step n={4} title="Rule-based na kalkulasyon">
          Ginamit ang rule <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-[13px]">{r.ruleId}</code>.
          Deterministikong TypeScript rules ito: pareho ang sagot, pareho ang resulta.{" "}
          <span className="font-medium">Walang AI na gumagawa ng saklaw ng parusa.</span>
        </Step>
        <Step n={5} title="Resulta" last>
          {r.penalty ? `${formatRange(r.penalty.min, r.penalty.max)} (${r.penalty.name}).` : r.statusNote}
        </Step>
      </ol>
    </details>
  );
}

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last && <span aria-hidden="true" className="absolute bottom-1 left-[13px] top-8 w-px bg-line" />}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-[13px] font-medium text-navy">
        {n}
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-[15px] font-medium text-ink">{title}</p>
        <div className="mt-1 text-sm leading-relaxed text-ink">{children}</div>
      </div>
    </li>
  );
}

/** Single-choice pill group built on native radios, so arrow keys and screen readers work as expected. */
function Segmented<T extends string>({
  label,
  showLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  showLabel?: boolean;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className={showLabel ? "mb-2 text-[13px] text-subtle" : "sr-only"}>{label}</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-paper p-1">
        {options.map((o) => (
          <label
            key={o.id}
            className={`cursor-pointer rounded-lg px-3 py-1 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-navy ${
              value === o.id ? "bg-surface font-medium text-ink shadow-xs" : "text-muted hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Toggletip: tap or click a term to see its plain-language meaning. Escape or clicking elsewhere closes it. */
function Term({ definition, children }: { definition: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapper = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <span ref={wrapper} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          // Open toward whichever side has room, so the bubble doesn't run off a phone screen.
          const rect = button.current?.getBoundingClientRect();
          setAlignRight(!!rect && rect.left > window.innerWidth / 2);
          setOpen((o) => !o);
        }}
        className="cursor-help text-left underline decoration-line-strong decoration-dotted underline-offset-4 hover:decoration-navy"
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className={`absolute top-full z-30 mt-2 block w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-3 text-left font-sans text-[13px] font-normal leading-relaxed text-ink shadow-[0_8px_24px_-8px_rgb(22_32_47/0.2)] ${
            alignRight ? "right-0" : "left-0"
          }`}
        >
          {definition}
        </span>
      )}
    </span>
  );
}

// The scenario is written once on the assessment page and never changes here, so there is
// nothing to subscribe to; the server snapshot is null because sessionStorage is browser-only.
const subscribeNever = () => () => {};

function ScenarioQuote() {
  const scenario = useSyncExternalStore(subscribeNever, readScenario, () => null);
  if (!scenario) return null;
  return (
    <p className="mt-4 max-w-2xl rounded-2xl rounded-bl-md bg-navy-tint px-4 py-3 text-[15px] leading-relaxed text-ink">
      <span className="sr-only">Ang inilarawan mo: </span>
      {scenario}
    </p>
  );
}

function Checklist({ steps }: { steps: NextStep[] }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {steps.map((s, i) => (
        <li key={s.title}>
          <label className="flex cursor-pointer gap-3 px-inset py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-navy">
            <input
              type="checkbox"
              checked={!!done[i]}
              onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                done[i] ? "border-navy bg-navy text-white" : "border-line-strong bg-surface"
              }`}
            >
              {done[i] && <Check className="h-3 w-3" />}
            </span>
            <span>
              <span className={`block text-[15px] font-medium ${done[i] ? "text-subtle line-through" : "text-ink"}`}>
                {s.title}
              </span>
              <span className="mt-1 block max-w-2xl text-sm leading-relaxed text-muted">{s.detail}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
