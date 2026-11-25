"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { expectedQuestions, offenseList, offenses, pruneAnswers } from "../_lib/assessment/offenses";
import { toQuery } from "../_lib/assessment/params";
import { readDraft, readScenario, subscribeAssessment, writeDraft, type Draft } from "../_lib/assessment/storage";
import type { Offense, OffenseId, Via } from "../_lib/assessment/types";
import { useLanguage, useT } from "../i18n";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Spinner } from "../ui";

type Mode = "loading" | "flow" | "pick" | "empty";

export function AssessmentFlow({ initial, unsupported }: { initial: Draft | null; unsupported: boolean }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [draft, setDraft] = useState<Draft | null>(initial);
  const [mode, setMode] = useState<Mode>(initial ? "flow" : unsupported ? "pick" : "loading");
  const [pickReason, setPickReason] = useState<"unsupported" | "change">(
    unsupported ? "unsupported" : "change",
  );
  const scenario = useSyncExternalStore(subscribeAssessment, readScenario, () => null);
  // A transition, unlike a flag, can't get stuck when Next.js restores a visited page.
  const [submitting, startNavigation] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const arrived = useRef(false);
  const skipNextWrite = useRef(false);

  // Re-runs when Next.js reveals a kept page; sessionStorage is the source of truth.
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true;
      // Also clears old `?q=` links that carried the story.
      if (window.location.search) window.history.replaceState(null, "", "/assessment");
      if (initial || unsupported) return;
    } else {
      // Don't let the effect below write this page's stale draft back before it re-syncs.
      skipNextWrite.current = true;
    }
    const saved = readDraft();
    const savedScenario = readScenario();
    setDraft(saved);
    setMode((m) => (m === "pick" && (saved || savedScenario) ? "pick" : saved ? "flow" : "empty"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (skipNextWrite.current) {
      skipNextWrite.current = false;
      return;
    }
    if (draft) writeDraft(draft);
  }, [draft]);

  // Move focus to the new question for keyboard and screen-reader users.
  const stepKey = draft ? `${draft.offense}:${draft.step}` : "";
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [stepKey]);

  function chooseOffense(id: OffenseId) {
    setDraft((d) =>
      d && d.offense === id ? { ...d, step: 0 } : { offense: id, via: "manual", answers: {}, step: 0 },
    );
    setMode("flow");
  }

  if (mode === "loading") return <AssessmentSkeleton />;

  if (mode === "empty") {
    return (
      <Frame>
        <div className="mx-auto max-w-md py-10 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.assessment.emptyTitle}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{t.assessment.emptyBody}</p>
          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-medium text-white hover:bg-navy-deep"
          >
            {t.home.describe} <ArrowRight />
          </Link>
        </div>
      </Frame>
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
        label: x.summaryLabel,
        answer: x.choices.find((c) => c.value === draft.answers[x.id])?.label,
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
    <Frame aside={summary}>
      <div>
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-navy">
            {t.assessment.questionOf(step + 1, questions.length)}
          </span>
          <span className="text-subtle">{offense.name[lang]}</span>
        </div>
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
              className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-navy" : "bg-line"}`}
            />
          ))}
        </div>
      </div>

      {step === 0 && scenario && (
        <div className="mt-8 flex justify-end">
          <p className="max-w-[min(85%,40rem)] rounded-2xl rounded-br-md bg-navy-tint px-4 py-3 text-[15px] leading-relaxed text-ink">
            {scenario}
          </p>
        </div>
      )}

      <fieldset className="mt-8" aria-describedby={`${q.id}-help`}>
        <legend className="contents">
          <h1
            ref={heading}
            tabIndex={-1}
            className="max-w-3xl text-2xl font-semibold leading-snug tracking-tight text-ink focus:outline-none sm:text-[28px]"
          >
            {q.title}
          </h1>
        </legend>
        <p id={`${q.id}-help`} className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
          {q.help}
        </p>

        <div className="mt-block space-y-2">
          {q.choices.map((c) => {
            const checked = selected === c.value;
            return (
              <label
                key={c.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-surface px-inset py-3 transition-colors sm:px-5 sm:py-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy ${
                  checked ? "border-navy bg-navy-tint" : "border-line hover:border-line-strong"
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
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    checked ? "border-navy bg-navy text-white" : "border-line-strong bg-surface"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
                <span>
                  <span className="block text-[15px] font-medium text-ink">{c.label}</span>
                  {c.hint && <span className="mt-1 block max-w-2xl text-[13px] leading-snug text-muted">{c.hint}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <details key={q.id} className="group mt-4 rounded-xl border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
          {t.assessment.whyAsked}
          <ChevronDown className="h-4 w-4 text-subtle transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line px-4 py-3">
          <p className="max-w-2xl text-sm leading-relaxed text-muted">{q.why}</p>
        </div>
      </details>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(step - 1)}
          disabled={step === 0 || submitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft /> {t.assessment.back}
        </button>
        <div className="flex items-center gap-3">
          {!selected && (
            <span className="hidden text-[13px] text-subtle sm:inline">{t.assessment.pickToContinue}</span>
          )}
          <button
            type="button"
            onClick={next}
            disabled={!selected || submitting}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-medium text-white transition-colors hover:bg-navy-deep disabled:cursor-not-allowed disabled:bg-navy/40"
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

      <details className="group mt-section rounded-xl border border-line bg-surface @split:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
          {t.assessment.summary}
          <ChevronDown className="h-4 w-4 text-subtle transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line px-4 py-4">{summary}</div>
      </details>
    </Frame>
  );
}

export function AssessmentSkeleton() {
  const t = useT();
  return (
    <Frame
      aside={
        <div className="space-y-4" aria-hidden="true">
          <div className="h-3 w-24 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-12 rounded bg-paper-deep motion-safe:animate-pulse" />
          <div className="h-24 rounded bg-paper-deep motion-safe:animate-pulse" />
        </div>
      }
    >
      <div role="status" className="space-y-4">
        <span className="sr-only">{t.assessment.loading}</span>
        <div className="h-3 w-32 rounded bg-paper-deep motion-safe:animate-pulse" />
        <div className="h-8 w-3/4 rounded bg-paper-deep motion-safe:animate-pulse" />
        <div className="h-14 rounded-xl bg-paper-deep motion-safe:animate-pulse" />
        <div className="h-14 rounded-xl bg-paper-deep motion-safe:animate-pulse" />
      </div>
    </Frame>
  );
}

function Frame({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const t = useT();
  return (
    <div className="@container flex-1 px-page py-page">
      <div className={`mx-auto grid w-full max-w-workspace ${aside ? "grid-split" : ""}`}>
        <div className="min-w-0">{children}</div>
        {aside && (
          <aside aria-label={t.assessment.summary} className="hidden @split:block">
            <div className="sticky top-6 rounded-2xl border border-line bg-surface p-card">{aside}</div>
          </aside>
        )}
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
    <div className="space-y-6 text-sm">
      <p className="hidden text-[11px] font-medium uppercase tracking-wider text-subtle @split:block">
        {t.assessment.summary}
      </p>

      {scenario && (
        <div>
          <p className="text-[13px] text-subtle">{t.assessment.youDescribed}</p>
          <p className="mt-1 line-clamp-4 leading-relaxed text-ink">{scenario}</p>
        </div>
      )}

      <div>
        <p className="text-[13px] text-subtle">{t.assessment.possibleOffense}</p>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <p className="font-semibold text-ink">
            {offense.name[lang]} <span className="font-mono text-xs font-normal text-subtle">{offense.ref}</span>
          </p>
          <button type="button" onClick={onChangeOffense} className="shrink-0 text-[13px] text-navy hover:underline">
            {t.assessment.change}
          </button>
        </div>
        <p className="mt-1 text-[13px] text-subtle">
          {via === "keyword" ? t.assessment.viaKeyword : t.assessment.viaManual}
        </p>
      </div>

      <div>
        <p className="text-[13px] text-subtle">{t.assessment.answers}</p>
        <ol className="mt-2 space-y-1">
          {items.map((it) => (
            <li key={it.label}>
              <button
                type="button"
                onClick={it.onEdit}
                aria-current={it.current ? "step" : undefined}
                className={`flex w-full items-baseline justify-between gap-3 -mx-2 rounded-lg px-2 py-1 text-left transition-colors hover:bg-paper ${
                  it.current ? "bg-paper" : ""
                }`}
              >
                <span className="text-muted">{it.label}</span>
                <span className={`text-right ${it.answer ? "font-medium text-ink" : "text-subtle"}`}>
                  {it.answer ?? "—"}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className="border-t border-line pt-4 text-xs leading-relaxed text-subtle">{t.site.disclaimer}.</p>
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
    <div className="mx-auto w-full max-w-content">
      <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-[28px]">
        {reason === "unsupported" ? t.assessment.unsupportedTitle : t.assessment.pickTitle}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        {reason === "unsupported" ? t.assessment.unsupportedBody : t.assessment.pickBody}
      </p>

      {scenario && reason === "unsupported" && (
        <p className="mt-6 rounded-xl bg-navy-tint px-4 py-3 text-[15px] leading-relaxed text-ink">{scenario}</p>
      )}

      <ul className="mt-6 space-y-2">
        {offenseList.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              onClick={() => onPick(o.id)}
              className={`flex w-full items-center justify-between gap-4 rounded-xl border bg-surface px-inset py-3 text-left sm:px-5 sm:py-4 transition-colors hover:border-navy/60 ${
                current === o.id ? "border-navy" : "border-line"
              }`}
            >
              <span>
                <span className="block text-[15px] font-medium text-ink">
                  {o.name[lang]} <span className="font-mono text-xs font-normal text-subtle">{o.ref}</span>
                </span>
                <span className="mt-1 block text-[13px] text-muted">{o.description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-subtle" />
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setNone(true)}
            aria-expanded={none}
            className="w-full rounded-xl border border-dashed border-line-strong px-inset py-3 text-left sm:px-5 sm:py-4 text-[15px] text-muted transition-colors hover:border-navy/60 hover:text-ink"
          >
            {t.assessment.noneOfThese}
          </button>
        </li>
      </ul>

      {none && (
        <div role="status" className="mt-4 rounded-xl border border-line border-l-2 border-l-gold bg-surface p-inset">
          <p className="text-[15px] font-medium text-ink">{t.assessment.notCoveredTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {t.assessment.notCovered.before}{" "}
            <a href="https://www.pao.gov.ph" target="_blank" rel="noreferrer" className="text-navy underline">
              Public Attorney&apos;s Office
            </a>{" "}
            {t.assessment.notCovered.middle}{" "}
            <a href="https://www.ibp.ph" target="_blank" rel="noreferrer" className="text-navy underline">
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
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-line-strong"
          >
            <ArrowLeft /> {t.assessment.backToQuestions}
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-line-strong"
          >
            <ArrowLeft /> {t.assessment.editDescription}
          </Link>
        )}
      </div>
    </div>
  );
}
