"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatDuration, formatRange } from "../_lib/assessment/engine";
import { nextStepsFor, roles, type Role } from "../_lib/assessment/next-steps";
import { assistance, glossary, offenses, splitPenaltyTerms } from "../_lib/assessment/offenses";
import { readScenario, writeResult } from "../_lib/assessment/storage";
import type { Lang, NextStep, Result } from "../_lib/assessment/types";
import { langs, messages } from "../_lib/i18n/messages";
import { lawTextRefs, sourceFor, type LawTextRef } from "../_lib/law-text";
import { useLanguage, useT } from "../i18n";
import { useStartNew } from "../shell";
import { Check, ChevronDown, External, Info, primaryButton, secondaryButton, site } from "../ui";

export function ResultsView({ result: r, query, editHref }: { result: Result; query: string; editHref: string }) {
  const { lang: siteLang, t } = useLanguage();
  // Follows the site language unless changed here for this one explanation.
  const [override, setLang] = useState<Lang | null>(null);
  const lang = override ?? siteLang;
  const languages = langs.map((id) => ({
    id,
    label: id === "hil" ? `${messages.hil.meta.languageName} (${t.results.draft})` : messages[id].meta.languageName,
  }));
  const [role, setRole] = useState<Role>("general");
  const startNew = useStartNew();

  useEffect(() => writeResult(query), [query]);

  const hasRange = r.status === "penalty" || r.status === "table";
  const summary = hasRange ? offenses[r.offenseId].definition[lang] : r.statusNote;

  return (
    <div className="@container flex-1 px-page py-page">
      <article className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] font-medium text-navy">{t.results.eyebrow}</p>
              <Segmented label={t.results.explanationLanguage} options={languages} value={lang} onChange={setLang} />
            </div>

            <h1 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {r.headline}
            </h1>
            <p lang={hasRange ? lang : "fil"} className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">
              {summary}
            </p>
            <p className="mt-3 text-[13px] text-subtle">
              <Term definition={glossary.provision}>{t.results.basis}</Term>: <span className="font-mono">{r.provision}</span>
            </p>

            <ScenarioQuote />

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={editHref} className={secondaryButton}>
                {t.results.editAnswers}
              </Link>
              <button type="button" className={primaryButton} onClick={startNew}>
                {t.results.newAssessment}
              </button>
            </div>

            {!site.lawyerReviewed && (
              <p className="mt-6 flex gap-2 border-l-2 border-gold pl-3 text-[13px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <span className="font-medium text-ink">{t.results.provisionalLead}</span> {t.results.provisionalBody}
                </span>
              </p>
            )}
          </header>

          <div className="mt-section space-y-section">
            <Section title={t.results.possiblePenalty}>
              <PenaltySummary r={r} lang={siteLang} />
              <UncertaintyPanel u={r.uncertainty} />
            </Section>

            <Section title={t.results.whatItMeans}>
              <p lang={lang} className="max-w-2xl text-[17px] leading-relaxed text-ink">
                {r.explain[lang]}
              </p>
            </Section>

            <Section title={t.results.nextSteps}>
              <Segmented label={t.results.whoAreYou} showLabel options={roles} value={role} onChange={setRole} />
              <div className="mt-4">
                <Checklist key={role} steps={nextStepsFor(r, role)} />
              </div>
              <LegalHelp />
            </Section>
          </div>
        </div>

        <aside aria-label={t.results.basisAside} className="min-w-0 space-y-section">
          <Section title={t.results.lawsRelied}>
            <LegalSources r={r} />
          </Section>

          <Reasoning r={r} lang={siteLang} />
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

function PenaltySummary({ r, lang }: { r: Result; lang: Lang }) {
  const t = useT();
  if (r.status === "penalty" && r.penalty) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-card">
        <p className="text-[13px] text-subtle">
          <Term definition={glossary.statutory}>{t.results.statutoryPenalty}</Term> · {t.results.possibleNotCertain}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[13px] text-muted">{t.results.minimum}</p>
            <p className="text-2xl font-semibold tracking-tight text-navy">{formatDuration(r.penalty.min, lang)}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted">{t.results.maximum}</p>
            <p className="text-2xl font-semibold tracking-tight text-navy">{formatDuration(r.penalty.max, lang)}</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-muted">{t.results.ofImprisonment}</p>

        <p className="mt-4 text-sm text-ink">
          <span className="text-subtle">{t.results.nameInLaw} </span>
          <PenaltyName name={r.penalty.name} />
        </p>

        <div className="mt-4 border-t border-line pt-4">
          <p className="text-[13px] text-subtle">{t.results.rangeBasedOnAnswers}</p>
          <AnswerList answers={r.answersUsed} />
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          {t.results.notExactSentence}
        </p>
      </div>
    );
  }

  if (r.status === "table" && r.table) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <p className="px-card pt-card text-[15px] text-ink">
          {t.results.tableIntro.before} <Term definition={glossary.statutory}>{t.results.tableIntro.term}</Term>
          {t.results.tableIntro.after}
        </p>
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {r.table.map((row) => (
            <li key={row.label} className="grid gap-1 px-card py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <span className="font-mono text-[13px] text-ink">{row.label}</span>
              <span className="text-sm text-ink">
                {formatRange(row.min, row.max, lang)}
                <span className="block text-[13px] text-muted">
                  <PenaltyName name={row.penaltyName} />
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-line px-card py-4">
          <p className="text-[13px] text-subtle">{t.results.basedOnAnswers}</p>
          <AnswerList answers={r.answersUsed} />
        </div>
      </div>
    );
  }

  const label = t.results.status[r.status as keyof typeof t.results.status];
  return (
    <div className="rounded-2xl border border-line bg-surface p-card">
      <p className="text-[15px] font-medium text-ink">{label}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-muted">
        {r.status === "unsupported"
          ? t.results.statusBody.unsupported
          : r.status === "out-of-scope" || r.status === "pending-data"
            ? t.results.statusBody.noData
            : t.results.statusBody.civil}
      </p>
      <div className="mt-4 border-t border-line pt-4">
        <p className="text-[13px] text-subtle">{t.results.basedOnAnswers}</p>
        <AnswerList answers={r.answersUsed} />
      </div>
    </div>
  );
}

function UncertaintyPanel({ u }: { u: Result["uncertainty"] }) {
  const t = useT();
  if (u.missing.length + u.unsupported.length + u.review.length === 0) return null;
  return (
    <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
      {u.missing.length > 0 && (
        <div className="p-card">
          <p className="text-[15px] font-medium text-ink">{t.results.conditional}</p>
          <p className="mt-1 text-[13px] text-muted">{t.results.conditionalBody}</p>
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
          <p className="text-[15px] font-medium text-ink">{t.results.notComputed}</p>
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
            {t.results.needsLawyer}
          </p>
          <p className="mt-1 text-[13px] text-muted">{t.results.needsLawyerBody}</p>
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
  const t = useT();
  return (
    <div className="mt-6 rounded-xl border border-line bg-surface">
      <p className="border-b border-line px-inset py-2 text-[13px] font-medium text-ink">{t.results.freeLegalHelp}</p>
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
        {t.results.officialSitesOnly}
      </p>
    </div>
  );
}

function LegalSources({ r }: { r: Result }) {
  const { law, article, amendment, sources } = r.legalBasis;
  const t = useT();
  const refs = lawTextRefs(article);
  return (
    <>
      <p className="text-[15px] leading-relaxed text-ink">
        {article} — {law}
        {amendment && (
          <>
            , {t.results.per}{" "}
            {amendment.startsWith("RA 10951") ? <Term definition={glossary["RA 10951"]}>{amendment}</Term> : amendment}
          </>
        )}
        .
      </p>
      {refs.length > 0 && (
        <div className="mt-4 space-y-2">
          {refs.map((ref) => (
            <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} />
          ))}
        </div>
      )}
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
        <p className="mt-2 text-sm text-muted">{t.results.noSources}</p>
      )}
    </>
  );
}

type LawText = { sourceUrl: string; chunks: { paragraph: string | null; content: string }[] };
type FullTextState = { status: "idle" | "loading" | "missing" } | { status: "ready"; text: LawText };

// The stored statute, word for word, fetched only when opened. The request names the article,
// never the story. With no stored text, only the official source link is shown: no gap is filled.
function FullText({ lawRef }: { lawRef: LawTextRef }) {
  const t = useT();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FullTextState>({ status: "idle" });
  const source = sourceFor(lawRef);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (!next || state.status === "ready" || state.status === "loading") return;
    setState({ status: "loading" });
    try {
      const response = await fetch(`/api/law?${new URLSearchParams({ source: lawRef.source, article: lawRef.article })}`);
      if (!response.ok) throw new Error();
      setState({ status: "ready", text: (await response.json()) as LawText });
    } catch {
      setState({ status: "missing" });
    }
  }

  const sourceLink = (href: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-navy hover:underline">
      {source.title} <External className="h-3.5 w-3.5" />
    </a>
  );

  return (
    <div className="rounded-xl border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className="flex w-full items-center justify-between gap-4 px-inset py-3 text-left text-sm transition-colors hover:bg-paper"
      >
        <span className="font-medium text-navy">
          {t.results.viewFullText} · Art. {lawRef.article}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-subtle transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="border-t border-line px-inset py-3 text-sm" aria-live="polite">
          {state.status === "ready" ? (
            <>
              <p className="text-xs text-subtle">{t.results.fullTextNote}</p>
              <div lang="en" className="mt-3 max-h-96 space-y-3 overflow-y-auto whitespace-pre-line leading-relaxed text-ink">
                {state.text.chunks.map((c, i) => (
                  <p key={i}>{c.content}</p>
                ))}
              </div>
              <p className="mt-3 text-muted">
                {t.results.fullTextSource}: {sourceLink(state.text.sourceUrl)}
              </p>
            </>
          ) : state.status === "missing" ? (
            <p className="text-muted">
              {t.results.fullTextMissing} {sourceLink(source.url)}
            </p>
          ) : (
            <p className="text-muted">{t.results.fullTextLoading}</p>
          )}
        </div>
      )}
    </div>
  );
}

function Reasoning({ r, lang }: { r: Result; lang: Lang }) {
  const t = useT();
  return (
    <details className="group rounded-2xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-card py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold text-ink">{t.results.howWeGotThis}</span>
          <span className="block text-[13px] text-subtle">{t.results.howWeGotThisSub}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-subtle transition-transform group-open:rotate-180" />
      </summary>
      <ol className="border-t border-line p-card">
        <Step n={1} title={t.results.stepOffense}>
          {r.offenseName[lang]} — {r.via === "keyword" ? t.results.fromYourWords : t.results.youPicked}.
        </Step>
        <Step n={2} title={t.results.stepAnswers}>
          <AnswerList answers={r.answersUsed} />
        </Step>
        <Step n={3} title={t.results.stepConditions}>
          <ul className="list-disc space-y-1 pl-4 marker:text-subtle">
            {r.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Step>
        <Step n={4} title={t.results.stepRules}>
          {t.results.ruleUsed} <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-[13px]">{r.ruleId}</code>.{" "}
          {t.results.ruleDeterministic} <span className="font-medium">{t.results.noAI}</span>
        </Step>
        <Step n={5} title={t.results.stepResult} last>
          {r.penalty ? `${formatRange(r.penalty.min, r.penalty.max, lang)} (${r.penalty.name}).` : r.statusNote}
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

// Native radios so arrow keys and screen readers work.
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

// Written once before this page, so nothing to subscribe to.
const subscribeNever = () => () => {};

function ScenarioQuote() {
  const t = useT();
  const scenario = useSyncExternalStore(subscribeNever, readScenario, () => null);
  if (!scenario) return null;
  return (
    <p className="mt-4 max-w-2xl rounded-2xl rounded-bl-md bg-navy-tint px-4 py-3 text-[15px] leading-relaxed text-ink">
      <span className="sr-only">{t.assessment.youDescribed}: </span>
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

export function ResultsSkeleton() {
  const t = useT();
  return (
    <div role="status" className="@container flex-1 px-page py-page">
      <span className="sr-only">{t.results.calculating}</span>
      <div className="mx-auto grid w-full max-w-workspace items-start gap-y-section grid-split">
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-9 w-1/2 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-4 w-3/4 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-40 rounded-2xl bg-paper-deep motion-safe:animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-paper-deep motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

// Shown instead of a result: no answers in the URL, or some still missing.
export function ResultsNotice(props: { kind: "empty" } | { kind: "incomplete"; missing: number; editHref: string }) {
  const t = useT();
  const { title, body, href, action } =
    props.kind === "empty"
      ? { title: t.results.noResultTitle, body: t.results.noResultBody, href: "/", action: t.results.startAssessment }
      : {
          title: t.results.incompleteTitle,
          body: t.results.incompleteBody(props.missing),
          href: props.editHref,
          action: t.results.continueAssessment,
        };
  return (
    <div className="flex flex-1 items-center justify-center px-page py-page">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-2 text-[15px] text-muted">{body}</p>
        <div className="mt-6 flex justify-center">
          <Link href={href} className={primaryButton}>
            {action}
          </Link>
        </div>
      </div>
    </div>
  );
}
