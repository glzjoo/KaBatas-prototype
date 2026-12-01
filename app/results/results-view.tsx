"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatDuration, formatRange } from "../_lib/assessment/engine";
import { nextStepsFor, roles, type Role } from "../_lib/assessment/next-steps";
import { assistance, glossary, localizeBracketText, offenses, splitPenaltyTerms } from "../_lib/assessment/offenses";
import { readScenario, writeResult } from "../_lib/assessment/storage";
import type { Lang, NextStep, Result } from "../_lib/assessment/types";
import { langs, messages } from "../_lib/i18n/messages";
import { lawTextRefs, sourceFor, type LawTextRef } from "../_lib/law-text";
import { useLanguage, useT } from "../i18n";
import { useStartNew } from "../shell";
import { Check, ChevronDown, External, Info, site } from "../ui";

const buttonBase =
  "inline-flex h-12 items-center justify-center rounded-lg px-6 text-sm transition-colors duration-150";
const outlineButton = `${buttonBase} border border-nav-line font-medium text-nav-text hover:border-nav-muted`;
const goldButton = `${buttonBase} bg-nav-accent font-semibold text-nav-bg hover:opacity-90`;

export function ResultsView({ result: r, query, editHref }: { result: Result; query: string; editHref: string }) {
  const { lang: siteLang, t } = useLanguage();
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
    <div className="flex-1 bg-nav-bg py-10 text-nav-text md:py-12 [&_:focus-visible]:outline-nav-accent!">
      <article className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-6 px-6 md:px-10 lg:grid-cols-[1fr_420px] lg:px-16">
        <div className="min-w-0 space-y-6">
          <header>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="text-sm font-medium uppercase tracking-wider text-nav-accent">{t.results.eyebrow}</p>
              <Segmented label={t.results.explanationLanguage} options={languages} value={lang} onChange={setLang} />
            </div>

            <h1 className="mt-4 max-w-3xl text-balance font-display text-[32px] font-bold leading-tight md:text-5xl">
              {r.headline}
            </h1>
            <p lang={hasRange ? lang : "fil"} className="mt-3 max-w-2xl text-[17px] leading-relaxed text-nav-muted">
              {summary}
            </p>
            <p className="mt-3 text-[13px] text-nav-muted">
              <Term definition={glossary.provision}>{t.results.basis}</Term>: <span className="font-mono">{r.provision}</span>
            </p>
            <p className="mt-3 flex max-w-2xl gap-2 text-sm leading-relaxed text-nav-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-nav-accent" />
              {t.guide.reminderBody}
            </p>

            <ScenarioQuote />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href={editHref} className={outlineButton}>
                {t.results.editAnswers}
              </Link>
              <button type="button" className={goldButton} onClick={startNew}>
                {t.results.newAssessment}
              </button>
            </div>
          </header>

          {!site.lawyerReviewed && (
            <div className="flex gap-3 rounded-xl border border-[#51432C] bg-[#242017] p-6">
              <Info className="mt-1 h-5 w-5 shrink-0 text-nav-accent" />
              <p className="text-sm leading-relaxed text-nav-muted">
                <span className="mb-1 block font-display text-lg font-bold text-nav-accent">{t.results.provisionalLead}</span>
                {t.results.provisionalBody}
              </p>
            </div>
          )}

          <Section title={t.results.possiblePenalty}>
            <PenaltySummary r={r} lang={siteLang} />
            <UncertaintyPanel u={r.uncertainty} />
          </Section>

          <Section title={t.results.whatItMeans}>
            <p lang={lang} className="max-w-2xl text-[17px] leading-relaxed text-nav-text">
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

        <aside aria-label={t.results.basisAside} className="min-w-0 space-y-6 lg:sticky lg:top-24">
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
    <section aria-labelledby={id} className="rounded-xl border border-nav-line bg-nav-hover p-6">
      <h2 id={id} className="mb-5 font-display text-2xl font-bold leading-tight text-nav-text md:text-[28px]">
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
      <div>
        <p className="text-[13px] text-nav-muted">
          <Term definition={glossary.statutory}>{t.results.statutoryPenalty}</Term> · {t.results.possibleNotCertain}
        </p>
        <div className="mt-4 grid divide-y divide-nav-line rounded-lg border border-nav-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="text-[13px] text-nav-muted">{t.results.minimum}</p>
            <p className="mt-1 font-display text-3xl font-bold leading-tight text-nav-accent md:text-[40px]">{formatDuration(r.penalty.min, lang)}</p>
          </div>
          <div className="p-5">
            <p className="text-[13px] text-nav-muted">{t.results.maximum}</p>
            <p className="mt-1 font-display text-3xl font-bold leading-tight text-nav-accent md:text-[40px]">{formatDuration(r.penalty.max, lang)}</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-nav-muted">{t.results.ofImprisonment}</p>

        <p className="mt-4 text-sm text-nav-text">
          <span className="text-nav-muted">{t.results.nameInLaw} </span>
          <PenaltyName name={r.penalty.name} lang={lang} />
        </p>

        <div className="mt-4 rounded-lg bg-[#333333] px-4 py-3">
          <p className="text-[13px] text-nav-muted">{t.results.rangeBasedOnAnswers}</p>
          <AnswerList answers={r.answersUsed} />
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-nav-muted">
          {t.results.notExactSentence}
        </p>
      </div>
    );
  }

  if (r.status === "table" && r.table) {
    return (
      <div className="overflow-hidden rounded-lg border border-nav-line">
        <p className="px-5 pt-5 text-[15px] text-nav-text">
          {t.results.tableIntro.before} <Term definition={glossary.statutory}>{t.results.tableIntro.term}</Term>
          {t.results.tableIntro.after}
        </p>
        <ul className="mt-4 divide-y divide-nav-line border-t border-nav-line">
          {r.table.map((row) => (
            <li key={row.label} className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <span className="font-mono text-[13px] text-nav-text">{localizeBracketText(row.label, lang)}</span>
              <span className="text-sm text-nav-text">
                {formatRange(row.min, row.max, lang)}
                <span className="block text-[13px] text-nav-muted">
                  <PenaltyName name={row.penaltyName} lang={lang} />
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-nav-line bg-[#333333] px-4 py-3">
          <p className="text-[13px] text-nav-muted">{t.results.basedOnAnswers}</p>
          <AnswerList answers={r.answersUsed} />
        </div>
      </div>
    );
  }

  const label = t.results.status[r.status as keyof typeof t.results.status];
  return (
    <div>
      <p className="text-[15px] font-medium text-nav-text">{label}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-nav-muted">
        {r.status === "unsupported"
          ? t.results.statusBody.unsupported
          : r.status === "out-of-scope" || r.status === "pending-data"
            ? t.results.statusBody.noData
            : t.results.statusBody.civil}
      </p>
      <div className="mt-4 rounded-lg bg-[#333333] px-4 py-3">
        <p className="text-[13px] text-nav-muted">{t.results.basedOnAnswers}</p>
        <AnswerList answers={r.answersUsed} />
      </div>
    </div>
  );
}

function UncertaintyPanel({ u }: { u: Result["uncertainty"] }) {
  const t = useT();
  if (u.missing.length + u.unsupported.length + u.review.length === 0) return null;
  return (
    <div className="mt-5 divide-y divide-[#51432C] rounded-xl border border-[#51432C] bg-[#242017]">
      {u.missing.length > 0 && (
        <div className="p-5">
          <p className="font-display text-lg font-bold text-nav-accent">{t.results.conditional}</p>
          <p className="mt-1 text-[13px] text-nav-muted">{t.results.conditionalBody}</p>
          <ul className="mt-3 space-y-3">
            {u.missing.map((m) => (
              <li key={m.fact} className="text-sm">
                <span className="block font-medium text-nav-text">{m.fact}</span>
                <span className="block max-w-2xl leading-relaxed text-nav-muted">{m.effect}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {u.unsupported.length > 0 && (
        <div className="p-5">
          <p className="font-display text-lg font-bold text-nav-accent">{t.results.notComputed}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-nav-muted marker:text-nav-muted">
            {u.unsupported.map((x) => (
              <li key={x} className="max-w-2xl">
                {x}
              </li>
            ))}
          </ul>
        </div>
      )}
      {u.review.length > 0 && (
        <div className="p-5">
          <p className="flex items-center gap-2 font-display text-lg font-bold text-nav-accent">
            <Info className="h-4 w-4 shrink-0 text-nav-accent" />
            {t.results.needsLawyer}
          </p>
          <p className="mt-1 text-[13px] text-nav-muted">{t.results.needsLawyerBody}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-nav-muted marker:text-nav-muted">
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
          <span className="text-nav-muted">{a.question}:</span> <span className="text-nav-text">{a.answer}</span>
        </li>
      ))}
    </ul>
  );
}

function PenaltyName({ name, lang }: { name: string; lang: Lang }) {
  return (
    <>
      {splitPenaltyTerms(localizeBracketText(name, lang)).map((part, i) =>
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
    <div className="mt-6 overflow-hidden rounded-lg bg-[#333333]">
      <p className="border-b border-nav-line px-inset py-2 text-[13px] font-medium text-nav-text">{t.results.freeLegalHelp}</p>
      <ul className="divide-y divide-nav-line">
        {[assistance.pao, assistance.ibp].map((a) => (
          <li key={a.title} className="flex flex-col gap-1 px-inset py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <span>
              <span className="block text-sm font-medium text-nav-text">{a.title}</span>
              <span className="block text-[13px] text-nav-muted">{a.detail}</span>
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
      <p className="border-t border-nav-line px-inset py-2 text-xs text-nav-muted">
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
      <p className="text-[15px] leading-relaxed text-nav-text">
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
        <ul className="mt-4 divide-y divide-nav-line overflow-hidden rounded-lg bg-[#333333]">
          {sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 px-inset py-3 text-sm transition-colors hover:bg-nav-line"
              >
                <span>
                  <span className="block font-semibold text-nav-accent">{s.title}</span>
                  <span className="block text-[13px] text-nav-muted">
                    {t.results.fullTextAt} {s.detail}
                  </span>
                </span>
                <External className="h-4 w-4 shrink-0 text-nav-muted" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-nav-muted">{t.results.noSources}</p>
      )}
    </>
  );
}

type LawText = { sourceUrl: string; chunks: { paragraph: string | null; content: string }[] };
type FullTextState = { status: "idle" | "loading" | "missing" | "unavailable" } | { status: "ready"; text: LawText };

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
      if (response.status === 404) return setState({ status: "missing" });
      if (!response.ok) throw new Error();
      setState({ status: "ready", text: (await response.json()) as LawText });
    } catch {
      setState({ status: "unavailable" });
    }
  }

  const sourceLink = (href: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-nav-accent hover:underline">
      {source.title} <External className="h-3.5 w-3.5" />
    </a>
  );

  return (
    <div className="overflow-hidden rounded-lg bg-[#333333]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className="flex w-full items-center justify-between gap-4 px-inset py-3 text-left text-sm transition-colors hover:bg-nav-line"
      >
        <span className="font-semibold text-nav-accent">
          {t.results.viewFullText} · Art. {lawRef.article}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-nav-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="border-t border-nav-line px-inset py-3 text-sm" aria-live="polite">
          {state.status === "ready" ? (
            <>
              <p className="text-xs text-nav-muted">{t.results.fullTextNote}</p>
              <div lang="en" className="mt-3 max-h-96 space-y-3 overflow-y-auto whitespace-pre-line leading-relaxed text-nav-text">
                {state.text.chunks.map((c, i) => (
                  <p key={i}>{c.content}</p>
                ))}
              </div>
              <p className="mt-3 text-nav-muted">
                {t.results.fullTextSource}: {sourceLink(state.text.sourceUrl)}
              </p>
            </>
          ) : state.status === "missing" || state.status === "unavailable" ? (
            <p className="text-nav-muted">
              {state.status === "missing" ? t.results.fullTextMissing : t.results.fullTextUnavailable} {sourceLink(source.url)}
            </p>
          ) : (
            <p className="text-nav-muted">{t.results.fullTextLoading}</p>
          )}
        </div>
      )}
    </div>
  );
}

function Reasoning({ r, lang }: { r: Result; lang: Lang }) {
  const t = useT();
  return (
    <details className="group rounded-xl border border-nav-line bg-nav-hover">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-6 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-display text-2xl font-bold leading-tight text-nav-text md:text-[28px]">{t.results.howWeGotThis}</span>
          <span className="block text-[13px] text-nav-muted">{t.results.howWeGotThisSub}</span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-nav-accent transition-transform group-open:rotate-180" />
      </summary>
      <ol className="border-t border-nav-line p-6">
        <Step n={1} title={t.results.stepOffense}>
          {r.offenseName[lang]} — {r.via === "keyword" ? t.results.fromYourWords : t.results.youPicked}.
        </Step>
        <Step n={2} title={t.results.stepAnswers}>
          <AnswerList answers={r.answersUsed} />
        </Step>
        <Step n={3} title={t.results.stepConditions}>
          <ul className="list-disc space-y-1 pl-4 marker:text-nav-muted">
            {r.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Step>
        <Step n={4} title={t.results.stepRules}>
          {t.results.ruleUsed} <code className="rounded bg-[#333333] px-1.5 py-0.5 font-mono text-[13px]">{r.ruleId}</code>.{" "}
          {t.results.ruleDeterministic} <span className="font-medium">{t.results.noAI}</span>
        </Step>
        <Step n={5} title={t.results.stepResult} last>
          {r.penalty ? `${formatRange(r.penalty.min, r.penalty.max, lang)} (${localizeBracketText(r.penalty.name, lang)}).` : r.statusNote}
        </Step>
      </ol>
    </details>
  );
}

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last && <span aria-hidden="true" className="absolute bottom-1 left-[13px] top-8 w-px bg-nav-line" />}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-nav-muted bg-[#333333] text-[13px] font-medium text-nav-accent">
        {n}
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-[15px] font-medium text-nav-text">{title}</p>
        <div className="mt-1 text-sm leading-relaxed text-nav-text">{children}</div>
      </div>
    </li>
  );
}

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
      <legend className={showLabel ? "mb-2 text-[13px] text-nav-muted" : "sr-only"}>{label}</legend>
      <div className="inline-flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nav-accent ${
              value === o.id
                ? "border-nav-accent bg-nav-accent font-semibold text-nav-bg"
                : "border-nav-line text-nav-muted hover:border-nav-muted hover:text-nav-text"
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
          const rect = button.current?.getBoundingClientRect();
          setAlignRight(!!rect && rect.left > window.innerWidth / 2);
          setOpen((o) => !o);
        }}
        className="cursor-help text-left underline decoration-nav-muted decoration-dotted underline-offset-4 hover:decoration-nav-accent"
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className={`absolute top-full z-30 mt-2 block w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-nav-line bg-nav-hover p-3 text-left font-sans text-[13px] font-normal leading-relaxed text-nav-text shadow-lg ${
            alignRight ? "right-0" : "left-0"
          }`}
        >
          {definition}
        </span>
      )}
    </span>
  );
}

const subscribeNever = () => () => {};

function ScenarioQuote() {
  const t = useT();
  const scenario = useSyncExternalStore(subscribeNever, readScenario, () => null);
  if (!scenario) return null;
  return (
    <p className="mt-5 max-w-2xl rounded-lg bg-[#333333] px-4 py-3 text-[15px] leading-relaxed text-nav-text">
      <span className="sr-only">{t.assessment.youDescribed}: </span>
      {scenario}
    </p>
  );
}

function Checklist({ steps }: { steps: NextStep[] }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  return (
    <ul className="divide-y divide-nav-line overflow-hidden rounded-lg border border-nav-line">
      {steps.map((s, i) => (
        <li key={s.title}>
          <label className="flex cursor-pointer gap-3 px-inset py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-nav-accent">
            <input
              type="checkbox"
              checked={!!done[i]}
              onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                done[i] ? "border-nav-accent bg-nav-accent text-nav-bg" : "border-nav-muted bg-[#333333]"
              }`}
            >
              {done[i] && <Check className="h-3 w-3" />}
            </span>
            <span>
              <span className={`block text-[15px] font-medium ${done[i] ? "text-nav-muted line-through" : "text-nav-text"}`}>
                {s.title}
              </span>
              <span className="mt-1 block max-w-2xl text-sm leading-relaxed text-nav-muted">{s.detail}</span>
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
    <div role="status" className="flex-1 bg-nav-bg py-10 md:py-12">
      <span className="sr-only">{t.results.calculating}</span>
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-6 px-6 md:px-10 lg:grid-cols-[1fr_420px] lg:px-16">
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-9 w-1/2 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-4 w-3/4 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-40 rounded-2xl bg-nav-line motion-safe:animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-nav-line motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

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
    <div className="flex flex-1 items-center justify-center bg-nav-bg px-6 py-10 text-nav-text md:px-10 lg:px-16 [&_:focus-visible]:outline-nav-accent!">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-bold text-nav-text">{title}</h1>
        <p className="mt-2 text-[15px] text-nav-muted">{body}</p>
        <div className="mt-6 flex justify-center">
          <Link href={href} className={goldButton}>
            {action}
          </Link>
        </div>
      </div>
    </div>
  );
}
