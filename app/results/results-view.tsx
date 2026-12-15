"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatRange } from "../_lib/assessment/engine";
import { isReferral, nextStepsFor, roles, type Role } from "../_lib/assessment/next-steps";
import { assistance, glossary, localizeBracketText, offenses, splitPenaltyTerms } from "../_lib/assessment/offenses";
import { readScenario, writeResult } from "../_lib/assessment/storage";
import type { Lang, NextStep, Result } from "../_lib/assessment/types";
import { langs, messages } from "../_lib/i18n/messages";
import { lawTextRefs } from "../_lib/law-text";
import { FullText } from "../components/FullText";
import { useLanguage, useT } from "../i18n";
import { useStartNew } from "../shell";
import { ChevronDown, container, External, eyebrow, h2Class, Info, page, primaryButton, secondaryButton, leadClass, site, subheadClass, titleClass } from "../ui";


export function ResultsView({ result: r, query, editHref }: { result: Result; query: string; editHref: string }) {
  const { lang, setLang, t } = useLanguage();
  const languages = langs.map((id) => ({
    id,
    label: id === "hil" ? `${messages.hil.meta.languageName} (${t.results.draft})` : messages[id].meta.languageName,
  }));
  const [role, setRole] = useState<Role>("general");
  const startNew = useStartNew();

  useEffect(() => writeResult(query), [query]);

  const hasRange = r.status === "penalty" || r.status === "table";
  const definition = hasRange ? offenses[r.offenseId].definition[lang] : r.statusNote;

  return (
    <div className={page}>
      <article data-rule={r.ruleId} className={`${container} space-y-8`}>
        {/* 1. The answer. */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={eyebrow}>{t.results.classification}</p>
            <Segmented quiet label={t.results.explanationLanguage} options={languages} value={lang} onChange={setLang} />
          </div>
          <h1 className="text-balance font-display text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">{r.headline}</h1>
          <p className="text-base text-nav-muted">{r.provision}</p>
        </header>

        <div className={card}>
          <PenaltySummary r={r} lang={lang} />
          <p className="mt-5 max-w-none border-t border-nav-divider pt-4 text-sm leading-relaxed text-nav-muted">
            {hasRange ? (
              <>
                <span className="font-semibold text-nav-text">{t.guide.reminderLead}</span> {t.guide.reminderBody}{" "}
              </>
            ) : (
              <>{t.results.courtDecides} </>
            )}
            {!site.lawyerReviewed && (
              <>
                <span className="font-semibold text-nav-text">{t.results.provisionalLead}</span> {t.results.provisionalBody}
              </>
            )}
          </p>
        </div>

        {/* 2. What could still change it. */}
        {hasUncertainty(r.uncertainty) && (
          <Section title={t.results.stillUnclear}>
            <UncertaintyPanel u={r.uncertainty} />
          </Section>
        )}

        {/* 3. In plain words. */}
        <Section title={t.results.whatItMeans}>
          <div
            lang={lang}
            className={`${card} grid gap-6 py-5! ${definition ? "md:grid-cols-[minmax(0,0.85fr)_1px_minmax(0,1.35fr)] md:items-center" : ""}`}
          >
            {definition && (
              <>
                <p className="text-balance font-display text-xl font-bold leading-snug text-nav-text md:text-2xl">{definition}</p>
                <span aria-hidden className="h-px bg-surface-card-line md:h-auto md:self-stretch" />
              </>
            )}
            <p className="text-base leading-relaxed text-nav-text md:text-[17px]">
              <WithRefs text={r.explain[lang]} />
            </p>
          </div>
        </Section>

        {(r.offenseId === "theft" || r.offenseId === "estafa") && (
          <Section title={t.results.theftVsEstafa}>
            <div lang={lang} className={`${card} space-y-4`}>
              {(["theft", "estafa"] as const).map((id) => (
                <p key={id} className="text-base leading-relaxed text-nav-text md:text-[17px]">
                  <span className="font-semibold">{offenses[id].name[lang]}:</span> {offenses[id].definition[lang]}
                </p>
              ))}
            </div>
          </Section>
        )}

        {/* 4. What to do. */}
        <Section title={t.results.nextSteps}>
          <div className={card}>
            {!isReferral(r) && <Segmented label={t.results.whoAreYou} showLabel options={roles} value={role} onChange={setRole} />}
            <NumberedSteps key={role} steps={nextStepsFor(r, role)} />
            <LegalHelp />
          </div>
        </Section>

        {/* 5. Everything behind the result, folded away. */}
        <details open className={`${card} group p-0!`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-5 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-lg font-bold text-nav-text">{t.results.howWeGotIt}</span>
            <ChevronDown className="h-5 w-5 shrink-0 text-nav-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-8 border-t border-nav-divider px-4 sm:px-6 lg:px-8 py-6">
            <div>
              <SubHeading>{t.results.youSaid}</SubHeading>
              <ScenarioQuote />
              <AnswerList answers={r.answersUsed} lang={lang} />
            </div>
            <div>
              <SubHeading>{t.results.ourReading}</SubHeading>
              <p className="mt-2 text-sm leading-relaxed text-nav-muted">{t.results.ourReadingNote}</p>
              <ol className="mt-4 space-y-3">
                <ReadingStep n={1} title={t.results.stepOffense}>
                  {r.offenseName[lang]}{" "}
                  <span className="text-nav-muted">({r.via === "keyword" ? t.results.fromYourWords : t.results.youPicked})</span>
                </ReadingStep>
                <ReadingStep n={2} title={t.results.stepConditions}>
                  <ul className="list-disc space-y-1.5 pl-4 marker:text-nav-accent">
                    {r.conditions.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </ReadingStep>
              </ol>
            </div>
            <div>
              <SubHeading>{t.results.lawsRelied}</SubHeading>
              <div className="mt-3">
                <LegalSources r={r} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-nav-muted">{t.results.rulePlain}</p>
            </div>
          </div>
        </details>

        <div className="flex flex-col-reverse gap-3 border-t border-nav-divider pt-6 sm:flex-row sm:justify-end">
          <Link href={editHref} className={secondaryButton}>
            {t.results.editAnswers}
          </Link>
          <button type="button" className={primaryButton} onClick={startNew}>
            {t.results.newAssessment}
          </button>
        </div>
      </article>
    </div>
  );
}

const card = "rounded-xl border border-nav-card-line bg-nav-card py-4 px-4 sm:px-6 lg:px-8 sm:py-6";
const inset = "rounded-[10px] border border-nav-inset-line bg-nav-card-inset";

function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className={subheadClass}>{children}</h3>;
}

function ReadingStep({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className={`${inset} flex gap-3 p-4`}>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-soft text-sm font-semibold text-nav-accent">
        {n}
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-sm font-medium text-nav-muted">{title}</p>
        <div className="mt-1 text-base leading-relaxed text-nav-text">{children}</div>
      </div>
    </li>
  );
}

/** Shows article citations inside a sentence ("Art. 315, par. 1(b)") in gold, without changing the text. */
function WithRefs({ text }: { text: string }) {
  return (
    <>
      {text.split(/(Art\. \d+(?:, par\. [\w()]+)?)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="font-medium text-nav-accent">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

const hasUncertainty = (u: Result["uncertainty"]) => u.missing.length + u.unsupported.length + u.review.length > 0;

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={`${h2Class} mb-4`}>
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
        <p className="text-sm text-nav-muted">
          <Term definition={glossary.statutory}>{t.results.statutoryPenalty}</Term>
        </p>
        <p className="mt-2 text-balance font-display text-[28px] font-bold leading-tight text-nav-accent md:text-[36px]">
          {formatRange(r.penalty.min, r.penalty.max, lang)}
        </p>
        <p className="mt-1 text-base text-nav-muted">{t.results.ofImprisonment}</p>
        <p className="mt-4 text-sm text-nav-text">
          <span className="text-nav-muted">{t.results.nameInLaw} </span>
          <PenaltyName name={r.penalty.name} lang={lang} />
        </p>
      </div>
    );
  }

  if (r.status === "table" && r.table) {
    return (
      <div className={`overflow-hidden ${inset}`}>
        <p className="px-5 pt-5 text-base text-nav-text">
          {t.results.tableIntro.before} <Term definition={glossary.statutory}>{t.results.tableIntro.term}</Term>
          {t.results.tableIntro.after}
        </p>
        <ul className="mt-4 divide-y divide-nav-inset-line border-t border-nav-inset-line">
          {r.table.map((row) => (
            <li key={row.label} className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <span className="font-mono text-sm text-nav-text">{localizeBracketText(row.label, lang)}</span>
              <span className="text-sm text-nav-text">
                {formatRange(row.min, row.max, lang)}
                <span className="block text-sm text-nav-muted">
                  <PenaltyName name={row.penaltyName} lang={lang} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const label = t.results.status[r.status as keyof typeof t.results.status];
  return (
    <div>
      <p className="font-display text-[28px] font-bold leading-tight text-nav-accent md:text-[32px]">{label}</p>
      <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-nav-muted">
        {r.status === "unsupported"
          ? t.results.statusBody.unsupported
          : r.status === "out-of-scope" || r.status === "pending-data"
            ? t.results.statusBody.noData
            : t.results.statusBody.civil}
      </p>
    </div>
  );
}

function UncertaintyPanel({ u }: { u: Result["uncertainty"] }) {
  const t = useT();
  if (!hasUncertainty(u)) return null;
  return (
    <div className="mt-3 divide-y divide-gold-line rounded-xl border border-gold-line bg-gold-surface">
      {u.missing.length > 0 && (
        <div className="py-5 px-4 sm:px-6 lg:px-8">
          <p className="font-display text-lg font-bold text-nav-accent">{t.results.conditional}</p>
          <p className="mt-1 text-sm text-nav-muted">{t.results.conditionalBody}</p>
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
        <div className="py-5 px-4 sm:px-6 lg:px-8">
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
        <div className="py-5 px-4 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-display text-lg font-bold text-nav-accent">
            <Info className="h-4 w-4 shrink-0 text-nav-accent" />
            {t.results.needsLawyer}
          </p>
          <p className="mt-1 text-sm text-nav-muted">{t.results.needsLawyerBody}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-base leading-relaxed text-nav-text marker:text-nav-accent">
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

function AnswerList({ answers, lang }: { answers: Result["answersUsed"]; lang: Lang }) {
  return (
    <dl className="mt-3 divide-y divide-nav-divider border-y border-nav-divider text-base">
      {answers.map((a) => (
        <div key={a.question.fil} className="grid gap-1 py-3">
          <dt className="text-sm text-nav-muted">{a.question[lang]}</dt>
          <dd className="font-medium text-nav-text">{a.answer[lang]}</dd>
        </div>
      ))}
    </dl>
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
    <div className={`mt-6 ${inset} px-inset py-4`}>
      <p className="text-sm font-semibold text-nav-text">{t.results.freeLegalHelp}</p>
      <ul className="mt-3 space-y-3">
        {[assistance.pao, assistance.ibp].map((a) => (
          <li key={a.title} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <span>
              <span className="block text-sm font-medium text-nav-text">{a.title}</span>
              <span className="block text-sm text-nav-muted">{a.detail}</span>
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
      <p className="mt-4 text-xs leading-relaxed text-nav-muted">{t.results.officialSitesOnly}</p>
    </div>
  );
}

function LegalSources({ r }: { r: Result }) {
  const { law, article, amendment, sources } = r.legalBasis;
  const t = useT();
  const refs = lawTextRefs(article);
  return (
    <>
      <p className="text-base leading-relaxed text-nav-text">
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
            <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} tone="card" />
          ))}
        </div>
      )}
      {sources.length > 0 ? (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className={`${inset} group flex h-full items-center justify-between gap-4 px-4 py-3.5 text-sm transition-colors hover:border-nav-hover-line hover:bg-nav-card-hover`}
              >
                <span>
                  <span className="block font-semibold text-nav-text group-hover:underline">{s.title}</span>
                  <span className="block text-sm text-nav-muted">
                    {t.results.fullTextAt} {s.detail}
                  </span>
                </span>
                <External className="h-4 w-4 shrink-0 text-nav-accent" />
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

function Segmented<T extends string>({
  label,
  showLabel,
  quiet,
  options,
  value,
  onChange,
}: {
  label: string;
  showLabel?: boolean;
  quiet?: boolean;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className={showLabel ? "mb-2 text-sm text-nav-muted" : "sr-only"}>{label}</legend>
      <div className={quiet ? "inline-flex flex-wrap gap-1 rounded-lg border border-nav-inset-line bg-nav-card-inset p-1" : "inline-flex flex-wrap gap-2"}>
        {options.map((o) => (
          <label
            key={o.id}
            className={`cursor-pointer text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nav-accent ${
              quiet
                ? `rounded-md px-3 py-1.5 ${value === o.id ? "bg-nav-accent font-semibold text-nav-bg" : "text-nav-muted hover:text-nav-text"}`
                : `rounded-lg border px-3 py-1.5 ${
                    value === o.id
                      ? "border-nav-accent bg-nav-accent font-semibold text-nav-bg"
                      : "border-nav-line text-nav-muted hover:border-nav-muted hover:text-nav-text"
                  }`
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
  const wrapper = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const note = useRef<HTMLSpanElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const anchor = wrapper.current;
    const popover = note.current;
    if (!open || !anchor || !popover) return;

    const position = () => {
      const { left } = anchor.getBoundingClientRect();
      const gutter = 12;
      const maxLeft = document.documentElement.clientWidth - popover.offsetWidth - gutter;
      popover.style.left = `${Math.max(gutter, Math.min(left, maxLeft)) - left}px`;
    };
    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [open]);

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
    <span ref={wrapper} className="relative inline-block">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        className="cursor-help rounded-sm border-b border-dotted border-current text-left leading-tight text-nav-accent hover:border-solid"
      >
        {children}
      </button>
      {open && (
        <span
          ref={note}
          id={id}
          role="note"
          className="absolute top-full left-0 z-30 mt-2 block w-72 max-w-[calc(100vw-2.5rem)] rounded-lg border border-nav-line-strong bg-nav-raised p-3 text-left font-sans text-sm font-normal leading-relaxed text-nav-text shadow-sm"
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
    <blockquote className={`mt-3 ${inset} px-4 py-3 text-base leading-relaxed [overflow-wrap:anywhere] text-nav-text`}>
      <span className="sr-only">{t.assessment.youDescribed}: </span>“{scenario}”
    </blockquote>
  );
}

function NumberedSteps({ steps }: { steps: NextStep[] }) {
  return (
    <ol className="mt-5 divide-y divide-nav-divider border-y border-nav-divider">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-3 py-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-soft text-sm font-semibold text-nav-accent">
            {i + 1}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-base font-semibold text-nav-text">{s.title}</p>
            <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-nav-muted">{s.detail}</p>
            {s.href && (
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-nav-accent hover:underline"
              >
                {s.hrefLabel ?? s.href} <External className="h-3.5 w-3.5 shrink-0" />
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ResultsSkeleton() {
  const t = useT();
  return (
    <div role="status" className={page}>
      <span className="sr-only">{t.results.calculating}</span>
      <div className={container}>
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-9 w-1/2 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-4 w-3/4 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-40 rounded-2xl bg-nav-line motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function ResultsNotice(props: { kind: "empty" } | { kind: "incomplete"; missing: number; editHref: string }) {
  const t = useT();
  const empty = props.kind === "empty";
  const { title, body, href, action } = empty
    ? { title: t.results.noResultTitle, body: t.results.noResultBody, href: "/", action: t.results.startAssessment }
    : {
        title: t.results.incompleteTitle,
        body: t.results.incompleteBody(props.missing),
        href: props.editHref,
        action: t.results.continueAssessment,
      };
  return (
    <div className={page}>
      <div className={container}>
        <div>
          <p className={eyebrow}>{t.results.eyebrow}</p>
          <h1 className={`${titleClass} mt-3`}>{title}</h1>
          {empty && <p className={`${leadClass} mt-4`}>{t.results.noResultLead}</p>}
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-nav-text">{body}</p>
          <Link href={href} className={`${primaryButton} mt-6`}>
            {action}
          </Link>

          {empty && (
            <section aria-labelledby="paano-results" className="mt-12 border-t border-nav-line pt-8">
              <h2 id="paano-results" className="font-display text-xl font-bold">
                {t.guide.howItWorks}
              </h2>
              <ol className="mt-5 grid gap-5 sm:grid-cols-3">
                {t.guide.steps.map((s, i) => (
                  <li key={s.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-sm font-semibold text-nav-accent">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-semibold text-nav-text">{s.title}</span>
                      <span className="mt-1 block text-sm leading-snug text-nav-muted">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-nav-muted">{t.guide.reminderBody}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
