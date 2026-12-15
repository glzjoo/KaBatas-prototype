"use client";

import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { expectedQuestions, offenseList, offenses, pruneAnswers } from "../_lib/assessment/offenses";
import { toQuery } from "../_lib/assessment/params";
import { readDraft, readScenario, subscribeAssessment, writeDraft, type Draft } from "../_lib/assessment/storage";
import type { Offense, OffenseId, Via } from "../_lib/assessment/types";
import { useLanguage, useT } from "../i18n";
import { ArrowLeft, ArrowRight, Check, ChevronDown, container, h2Class, page, primaryButton, secondaryButton, Spinner, surfaceCard } from "../ui";

type Mode = "loading" | "flow" | "pick" | "empty";

export function AssessmentFlow({ initial, unsupported }: { initial: Draft | null; unsupported: boolean }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [draft, setDraft] = useState<Draft | null>(initial);
  const [mode, setMode] = useState<Mode>(initial ? "flow" : unsupported ? "pick" : "loading");
  const [pickReason, setPickReason] = useState<"unsupported" | "change">(unsupported ? "unsupported" : "change");
  const scenario = useSyncExternalStore(subscribeAssessment, readScenario, () => null);
  const [submitting, startNavigation] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const arrived = useRef(false);
  const skipNextWrite = useRef(false);

  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true;
      if (window.location.search) window.history.replaceState(null, "", "/assessment");
      if (initial || unsupported) return;
    } else {
      skipNextWrite.current = true;
    }
    const saved = readDraft();
    setDraft(saved);
    setMode((m) => (m === "pick" && (saved || readScenario()) ? "pick" : saved ? "flow" : "empty"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (skipNextWrite.current) {
      skipNextWrite.current = false;
      return;
    }
    if (draft) writeDraft(draft);
  }, [draft]);

  const stepKey = draft ? `${draft.offense}:${draft.step}` : "";
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [stepKey]);

  function chooseOffense(id: OffenseId) {
    setDraft((d) => (d?.offense === id ? { ...d, step: 0 } : { offense: id, via: "manual", answers: {}, step: 0 }));
    setMode("flow");
  }

  if (mode === "loading") return <AssessmentSkeleton />;

  if (mode === "empty") {
    // Centred in the space between the top of the page and the footer, beside the sidebar.
    return (
      <div className="flex flex-1 items-center bg-nav-bg py-10 text-nav-text sm:py-16">
        <div className={container}>
          <section className={`${surfaceCard} mx-auto w-full max-w-3xl px-5 py-10 text-center sm:px-10 sm:py-12`}>
            <span className="mx-auto flex size-11 items-center justify-center rounded-lg border border-gold-line bg-gold-surface text-nav-accent">
              <ClipboardList className="size-5" aria-hidden />
            </span>
            <h1 className={`${h2Class} mt-5`}>{t.assessment.emptyTitle}</h1>
            <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-nav-muted md:text-lg">{t.assessment.emptyBody}</p>
            {/* Ink focus ring, not gold, so focus shows against the gold button in both themes. */}
            <Link href="/" className={`${primaryButton} mt-7 min-h-12 px-6! focus-visible:outline-nav-text`}>
              {t.home.describe} <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-nav-muted">{t.assessment.emptyHint}</p>
          </section>
        </div>
      </div>
    );
  }

  if (mode === "pick" || !draft) {
    return (
      <Frame>
        <OffensePicker
          reason={pickReason}
          scenario={scenario}
          current={draft?.offense}
          onPick={chooseOffense}
          onCancel={draft ? () => setMode("flow") : undefined}
        />
      </Frame>
    );
  }

  const offense = offenses[draft.offense];
  const questions = expectedQuestions(offense, draft.answers);
  const step = Math.min(draft.step, questions.length - 1);
  const q = questions[step];
  const selected = draft.answers[q.id];
  const isLast = step === questions.length - 1;

  const select = (value: string) =>
    setDraft((d) => (d ? { ...d, answers: { ...d.answers, [q.id]: value } } : d));
  const goTo = (i: number) => setDraft((d) => (d ? { ...d, step: i } : d));

  function next() {
    if (!selected || !draft) return;
    if (!isLast) return goTo(step + 1);
    const answers = pruneAnswers(offense, draft.answers);
    startNavigation(() => {
      router.push(`/results?${toQuery({ offense: draft.offense, via: draft.via, answers })}`);
    });
  }

  const summary = (
    <Summary
      scenario={scenario}
      offense={offense}
      via={draft.via}
      items={questions.map((x, i) => ({
        label: x.summaryLabel[lang],
        answer: x.choices.find((c) => c.value === draft.answers[x.id])?.label[lang],
        current: i === step,
        onEdit: () => goTo(i),
      }))}
      onChangeOffense={() => {
        setPickReason("change");
        setMode("pick");
      }}
    />
  );

  return (
    <Frame
      aside={summary}
      asideLabel={
        <>
          <span className="min-w-0 truncate">
            <span className="font-semibold text-nav-text">{offense.name[lang]}</span>{" "}
            <span className="text-nav-accent">{offense.ref}</span>
          </span>
          <span className="shrink-0 text-nav-muted">
            {t.assessment.answers} {questions.filter((x) => draft.answers[x.id]).length}/{questions.length}
          </span>
        </>
      }
    >
      <div>
        <p className="text-sm font-bold text-nav-accent">{t.assessment.questionOf(step + 1, questions.length)}</p>
        <div
          className="mt-2 flex gap-2"
          role="progressbar"
          aria-label={t.assessment.progress}
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={step + 1}
        >
          {questions.map((x, i) => (
            <span
              key={x.id}
              className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-nav-accent" : "bg-nav-line"}`}
            />
          ))}
        </div>
      </div>

      {step === 0 && scenario && (
        <div className="mt-6 flex justify-end">
          <p className="max-w-[85%] rounded-lg bg-nav-inset px-4 py-3 text-base leading-relaxed [overflow-wrap:anywhere] text-nav-text sm:max-w-[75%]">
            {scenario}
          </p>
        </div>
      )}

      <fieldset className="mt-6" aria-describedby={`${q.id}-help`}>
        <legend className="contents">
          <h2
            ref={heading}
            tabIndex={-1}
            className="max-w-3xl font-display text-2xl font-bold leading-tight text-nav-text focus:outline-none md:text-[32px]"
          >
            {q.title[lang]}
          </h2>
        </legend>
        <p id={`${q.id}-help`} className="mt-2 max-w-2xl text-base leading-relaxed text-nav-muted">
          {q.help[lang]}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {q.choices.map((c) => {
            const checked = selected === c.value;
            return (
              <label
                key={c.value}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border px-4 py-3.5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nav-accent ${
                  checked ? "border-nav-accent bg-gold-selected" : "border-nav-line bg-nav-raised hover:border-nav-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={c.value}
                  checked={checked}
                  onChange={() => select(c.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                    checked ? "border-nav-accent bg-nav-accent text-nav-bg" : "border-nav-line-strong"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
                <span>
                  <span className="block text-base font-medium text-nav-text">{c.label[lang]}</span>
                  {c.hint && <span className="mt-1 block max-w-2xl text-sm leading-snug text-nav-muted">{c.hint[lang]}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <details key={q.id} className="group mt-5">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-sm font-medium text-nav-accent [&::-webkit-details-marker]:hidden">
          {t.assessment.whyAsked}
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 rounded-lg border border-nav-line bg-nav-raised px-4 py-3">
          <p className="max-w-2xl text-sm leading-relaxed text-nav-muted">{q.why[lang]}</p>
        </div>
      </details>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(step - 1)}
          disabled={step === 0 || submitting}
          className={`${secondaryButton} shrink-0 px-5`}
        >
          <ArrowLeft /> {t.assessment.back}
        </button>
        <div className="flex flex-1 items-center justify-end gap-3 sm:flex-none">
          {!selected && (
            <span className="hidden text-sm text-nav-muted sm:inline">{t.assessment.pickToContinue}</span>
          )}
          <button
            type="button"
            onClick={next}
            disabled={!selected || submitting}
            className={`${primaryButton} flex-1 sm:flex-none`}
          >
            {submitting ? (
              <>
                <Spinner /> {t.assessment.calculating}
              </>
            ) : isLast ? (
              <>
                {t.assessment.seeResult} <ArrowRight />
              </>
            ) : (
              <>
                {t.assessment.continue} <ArrowRight />
              </>
            )}
          </button>
        </div>
      </div>
    </Frame>
  );
}

export function AssessmentSkeleton() {
  const t = useT();
  return (
    <Frame
      aside={
        <div className="space-y-4" aria-hidden="true">
          <div className="h-3 w-24 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-12 rounded bg-nav-line motion-safe:animate-pulse" />
          <div className="h-24 rounded bg-nav-line motion-safe:animate-pulse" />
        </div>
      }
    >
      <div role="status" className="space-y-4">
        <span className="sr-only">{t.assessment.loading}</span>
        <div className="h-3 w-32 rounded bg-nav-line motion-safe:animate-pulse" />
        <div className="h-8 w-3/4 rounded bg-nav-line motion-safe:animate-pulse" />
        <div className="h-14 rounded-xl bg-nav-line motion-safe:animate-pulse" />
        <div className="h-14 rounded-xl bg-nav-line motion-safe:animate-pulse" />
      </div>
    </Frame>
  );
}

function Frame({ children, aside, asideLabel }: { children: ReactNode; aside?: ReactNode; asideLabel?: ReactNode }) {
  const t = useT();
  return (
    <div className={page}>
      <div className={container}>
        {aside && <h1 className="sr-only">{t.guide.steps[1].title}</h1>}
        <div className={`grid grid-cols-1 items-start gap-4 lg:gap-6 ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(15rem,30%)]" : ""}`}>
          {aside && asideLabel && (
            <details className={`${surfaceCard} group lg:hidden`}>
              <summary
                className="flex cursor-pointer list-none items-center gap-3 px-4 sm:px-6 lg:px-8 py-3.5 text-sm [&::-webkit-details-marker]:hidden"
              >
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">{asideLabel}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-nav-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t border-nav-line px-4 sm:px-6 lg:px-8 py-4">{aside}</div>
            </details>
          )}
          <div className={`${surfaceCard} min-w-0 py-4 px-4 sm:px-6 lg:px-8 sm:py-6`}>{children}</div>
          {aside && (
            <aside aria-label={t.assessment.summary} className={`${surfaceCard} hidden min-w-0 py-5 px-4 sm:px-6 lg:px-8 lg:sticky lg:top-6 lg:block`}>
              <h2 className="mb-5 font-display text-2xl font-bold text-nav-text">{t.assessment.summary}</h2>
              {aside}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

function Summary({
  scenario,
  offense,
  via,
  items,
  onChangeOffense,
}: {
  scenario: string | null;
  offense: Offense;
  via: Via;
  items: { label: string; answer?: string; current: boolean; onEdit: () => void }[];
  onChangeOffense: () => void;
}) {
  const { lang, t } = useLanguage();
  return (
    <div className="divide-y divide-nav-line text-sm [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">

      {scenario && (
        <div>
          <p className="text-sm text-nav-muted">{t.assessment.youDescribed}</p>
          <p className="mt-1 line-clamp-4 leading-relaxed [overflow-wrap:anywhere] text-nav-text">{scenario}</p>
        </div>
      )}

      <div>
        <p className="text-sm text-nav-muted">{t.assessment.possibleOffense}</p>
        <p className="mt-1 font-display text-2xl font-bold text-nav-text">{offense.name[lang]}</p>
        <p className="mt-1 text-sm font-medium text-nav-accent">
          {offense.ref} ·{" "}
          <button type="button" onClick={onChangeOffense} className="rounded hover:underline">
            {t.assessment.change}
          </button>
        </p>
        <p className="mt-2 text-sm text-nav-muted">
          {via === "keyword" ? t.assessment.viaKeyword : t.assessment.viaManual}
        </p>
      </div>

      <div>
        <p className="text-sm text-nav-muted">{t.assessment.answers}</p>
        <ol className="mt-2 space-y-1">
          {items.map((it) => (
            <li key={it.label}>
              <button
                type="button"
                onClick={it.onEdit}
                aria-current={it.current ? "step" : undefined}
                className={`-mx-2 flex w-[calc(100%+1rem)] items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 hover:bg-nav-raised ${
                  it.current ? "bg-nav-raised" : ""
                }`}
              >
                <span className="text-nav-muted">{it.label}</span>
                <span className={`text-right ${it.answer ? "font-medium text-nav-text" : "text-nav-muted"}`}>
                  {it.answer ?? "—"}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

    </div>
  );
}

function OffensePicker({
  reason,
  scenario,
  current,
  onPick,
  onCancel,
}: {
  reason: "unsupported" | "change";
  scenario: string | null;
  current?: OffenseId;
  onPick: (id: OffenseId) => void;
  onCancel?: () => void;
}) {
  const [none, setNone] = useState(false);
  const { lang, t } = useLanguage();

  return (
    <div className="w-full">
      <h1 className={h2Class}>
        {reason === "unsupported" ? t.assessment.unsupportedTitle : t.assessment.pickTitle}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-nav-muted">
        {reason === "unsupported" ? t.assessment.unsupportedBody : t.assessment.pickBody}
      </p>

      {scenario && reason === "unsupported" && (
        <p className="mt-6 max-w-none rounded-xl bg-nav-inset px-4 py-3 text-base leading-relaxed [overflow-wrap:anywhere] text-nav-text">{scenario}</p>
      )}

      <ul className="mt-6 space-y-2">
        {offenseList.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              onClick={() => onPick(o.id)}
              className={`flex w-full items-center justify-between gap-4 rounded-xl border bg-nav-raised px-inset py-3 text-left sm:px-5 sm:py-4 transition-colors hover:border-nav-accent ${
                current === o.id ? "border-nav-accent" : "border-nav-line"
              }`}
            >
              <span>
                <span className="block text-base font-medium text-nav-text">
                  {o.name[lang]} <span className="font-mono text-xs font-normal text-nav-muted">{o.ref}</span>
                </span>
                <span className="mt-1 block text-sm text-nav-muted">{o.description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-nav-muted" />
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setNone(true)}
            aria-expanded={none}
            className="w-full rounded-xl border border-dashed border-nav-line-strong px-inset py-3 text-left sm:px-5 sm:py-4 text-base text-nav-muted transition-colors hover:border-nav-accent hover:text-nav-text"
          >
            {t.assessment.noneOfThese}
          </button>
        </li>
      </ul>

      {none && (
        <div role="status" className="mt-4 rounded-xl border border-nav-line border-l-2 border-l-nav-accent bg-nav-raised p-inset">
          <p className="text-base font-medium text-nav-text">{t.assessment.notCoveredTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-nav-muted">
            {t.assessment.notCovered.before}{" "}
            <a href="https://www.pao.gov.ph" target="_blank" rel="noreferrer" className="text-nav-accent underline">
              Public Attorney&apos;s Office
            </a>{" "}
            {t.assessment.notCovered.middle}{" "}
            <a href="https://www.ibp.ph" target="_blank" rel="noreferrer" className="text-nav-accent underline">
              IBP
            </a>
            {t.assessment.notCovered.after}
          </p>
        </div>
      )}

      <div className="mt-8 flex gap-3">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className={secondaryButton}
          >
            <ArrowLeft /> {t.assessment.backToQuestions}
          </button>
        ) : (
          <Link
            href="/"
            className={secondaryButton}
          >
            <ArrowLeft /> {t.assessment.editDescription}
          </Link>
        )}
      </div>
    </div>
  );
}
