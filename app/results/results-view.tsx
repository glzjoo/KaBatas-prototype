"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatDuration, formatRange } from "../_lib/assessment/engine";
import { nextStepsFor, roles, type Role } from "../_lib/assessment/next-steps";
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
  const definition = hasRange ? offenses[r.offenseId].definition[lang] : r.statusNote;

  return (
    <div className={page}>
      <article className={`${container} space-y-10 lg:space-y-12`}>
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <p className={eyebrow}>{t.results.classification}</p>
            <span className="rounded-full border border-gold-line bg-gold-surface px-2.5 py-0.5 text-xs font-medium text-nav-accent">
              {t.guide.reminderLead.replace(/\.$/, "")}
            </span>
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <h1 className="min-w-0 text-balance font-display text-[32px] font-bold leading-tight tracking-tight md:flex-1 md:text-[40px]">{r.headline}</h1>
            <div className="shrink-0 md:pb-1.5">
              <Segmented quiet label={t.results.explanationLanguage} options={languages} value={lang} onChange={setLang} />
            </div>
          </div>

          <dl className={`${card} grid p-0! divide-y divide-nav-card-line sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
            <Meta label={t.results.assessedAs}>{r.offenseName[lang]}</Meta>
            <Meta label={t.results.provisionLabel}>
              {r.legalBasis.article} — {r.legalBasis.law}
            </Meta>
            {r.legalBasis.amendment && <Meta label={t.results.amendedBy}>{r.legalBasis.amendment}</Meta>}
          </dl>

          <div className="grid gap-4 rounded-xl border border-nav-card-line border-l-[3px] border-l-nav-accent bg-[linear-gradient(90deg,rgb(227_188_103/0.08)_0%,var(--nav-card)_42%)] px-5 py-[18px] md:grid-cols-2 md:gap-8">
            <p className="text-base leading-relaxed text-nav-text">
              <span className="font-semibold text-nav-accent">{t.guide.reminderLead}</span> {t.guide.reminderBody}
            </p>
            {!site.lawyerReviewed && (
              <p className="text-base leading-relaxed text-nav-muted">
                <span className="font-semibold text-nav-text">{t.results.provisionalLead}</span> {t.results.provisionalBody}
              </p>
            )}
          </div>
        </header>

        <Section title={t.results.whatItMeans}>
          <div lang={lang} className={`${card} grid gap-7 lg:grid-cols-[1fr_1.2fr]`}>
            <div>
              <SubHeading>{hasRange ? t.results.whatLawSays : t.results.howItApplies}</SubHeading>
              {definition && <p className="mt-3 text-lg font-semibold leading-relaxed text-nav-text">{definition}</p>}
            </div>
            <div className="lg:border-l lg:border-nav-divider lg:pl-7">
              {hasRange && <SubHeading>{t.results.howItApplies}</SubHeading>}
              <p className={`${hasRange ? "mt-3" : ""} text-base leading-relaxed text-nav-text md:text-[17px]`}>
                <WithRefs text={r.explain[lang]} />
              </p>
            </div>
          </div>
        </Section>

        <Section title={t.results.whyThis}>
          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.25fr]">
            <div className={card}>
              <SubHeading>{t.results.youSaid}</SubHeading>
              <ScenarioQuote />
              <AnswerList answers={r.answersUsed} lang={siteLang} />
            </div>
            <div className={card}>
              <SubHeading>{t.results.ourReading}</SubHeading>
              <p className="mt-2 text-sm leading-relaxed text-nav-muted">{t.results.ourReadingNote}</p>
              <ol className="mt-5 space-y-3">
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
          </div>
          {hasUncertainty(r.uncertainty) && (
            <div className="mt-6">
              <SubHeading>{t.results.stillUnclear}</SubHeading>
              <UncertaintyPanel u={r.uncertainty} />
            </div>
          )}
        </Section>

        <Section title={t.results.possiblePenalty}>
          <div className={card}>
            <PenaltySummary r={r} lang={siteLang} />
            <p className={`mt-5 ${inset} px-4 py-3 text-sm text-nav-muted`}>
              <Term definition={glossary.provision}>{t.results.basis}</Term>: <span className="text-nav-text">{r.provision}</span>
            </p>
          </div>
        </Section>

        <Section title={t.results.lawsRelied}>
          <div className={card}>
            <LegalSources r={r} />
            <p className="mt-5 text-sm leading-relaxed text-nav-muted">{t.results.rulePlain}</p>
            <details className="group mt-3">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-sm font-medium text-nav-muted hover:text-nav-text [&::-webkit-details-marker]:hidden">
                {t.results.technicalDetails}
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>
              <p className={`mt-2 ${inset} px-4 py-3 text-sm leading-relaxed text-nav-muted`}>
                {t.results.ruleUsed} <code className="rounded bg-nav-inset px-1.5 py-0.5 font-mono text-nav-text">{r.ruleId}</code>.{" "}
                {t.results.ruleDeterministic}
              </p>
            </details>
          </div>
        </Section>

        <Section title={t.results.nextSteps}>
          <div className={card}>
            <Segmented label={t.results.whoAreYou} showLabel options={roles} value={role} onChange={setRole} />
            <NumberedSteps key={role} steps={nextStepsFor(r, role)} />
            <LegalHelp />
          </div>
        </Section>

        <div className="flex flex-col gap-3 border-t border-nav-divider pt-8 sm:flex-row sm:justify-end">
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

const card = "rounded-[14px] border border-nav-card-line bg-nav-card p-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]";
const inset = "rounded-[10px] border border-nav-inset-line bg-nav-card-inset";

function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className={subheadClass}>{children}</h3>;
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 px-5 py-4 md:px-6">
      <dt className="text-xs uppercase tracking-wider text-nav-muted">{label}</dt>
      <dd className="mt-1 text-base text-nav-text">{children}</dd>
    </div>
  );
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
          <Term definition={glossary.statutory}>{t.results.statutoryPenalty}</Term> · {t.results.possibleNotCertain}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className={`${inset} p-5`}>
            <p className="text-sm text-nav-muted">{t.results.minimum}</p>
            <p className="mt-1 font-display text-3xl font-bold leading-tight text-nav-accent md:text-[40px]">{formatDuration(r.penalty.min, lang)}</p>
          </div>
          <div className={`${inset} p-5`}>
            <p className="text-sm text-nav-muted">{t.results.maximum}</p>
            <p className="mt-1 font-display text-3xl font-bold leading-tight text-nav-accent md:text-[40px]">{formatDuration(r.penalty.max, lang)}</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-nav-muted">{t.results.ofImprisonment}</p>

        <p className="mt-4 text-sm text-nav-text">
          <span className="text-nav-muted">{t.results.nameInLaw} </span>
          <PenaltyName name={r.penalty.name} lang={lang} />
        </p>

        <p className="mt-4 text-sm leading-relaxed text-nav-muted">
          {t.results.notExactSentence}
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
      <p className="font-display text-xl font-bold text-nav-text">{label}</p>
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
        <div className="p-5">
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
          <p className="mt-1 text-sm text-nav-muted">{t.results.needsLawyerBody}</p>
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
    <div className={`mt-6 overflow-hidden ${inset}`}>
      <p className="border-b border-nav-inset-line px-inset py-2.5 text-sm font-semibold text-nav-text">{t.results.freeLegalHelp}</p>
      <ul className="divide-y divide-nav-inset-line">
        {[assistance.pao, assistance.ibp].map((a) => (
          <li key={a.title} className="flex flex-col gap-1 px-inset py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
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
      <p className="border-t border-nav-inset-line px-inset py-2.5 text-sm text-nav-muted">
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
            <FullText key={`${ref.source}-${ref.article}`} lawRef={ref} />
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
          className={`absolute top-full z-30 mt-2 block w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-nav-line bg-nav-hover p-3 text-left font-sans text-sm font-normal leading-relaxed text-nav-text shadow-lg ${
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
    <blockquote className={`mt-3 ${inset} px-4 py-3 text-base leading-relaxed text-nav-text`}>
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
        <div className="max-w-3xl">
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
