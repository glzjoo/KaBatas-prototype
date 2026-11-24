import { isOffenseId } from "./offenses";
import type { Answers, OffenseId, Via } from "./types";

// The story lives here, never in the URL, so it stays out of history and logs.
const SCENARIO = "kabatas:scenario";
const DRAFT = "kabatas:draft";
const RESULT = "kabatas:result";

export type Draft = { offense: OffenseId; via: Via; answers: Answers; step: number };

// sessionStorage throws in some private-browsing modes and when storage is disabled.
function tryStorage<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

// sessionStorage doesn't notify its own tab, so writes dispatch an event.
const CHANGE = "kabatas:storage";
const notify = () => window.dispatchEvent(new Event(CHANGE));

export function subscribeAssessment(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

export const readScenario = () => tryStorage(() => sessionStorage.getItem(SCENARIO), null);
export const writeScenario = (s: string) => tryStorage(() => sessionStorage.setItem(SCENARIO, s), undefined);

export function readDraft(): Draft | null {
  return tryStorage(() => {
    const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
    return d && isOffenseId(d.offense) ? (d as Draft) : null;
  }, null);
}

export function writeDraft(d: Draft) {
  tryStorage(() => sessionStorage.setItem(DRAFT, JSON.stringify(d)), undefined);
  notify();
}

// A string, so it's a stable useSyncExternalStore snapshot.
export const readDraftOffense = (): OffenseId | null => readDraft()?.offense ?? null;

export const readResult = () => tryStorage(() => sessionStorage.getItem(RESULT), null);

export function writeResult(query: string) {
  if (readResult() === query) return;
  tryStorage(() => sessionStorage.setItem(RESULT, query), undefined);
  notify();
}

export function clearAssessment() {
  tryStorage(() => {
    sessionStorage.removeItem(SCENARIO);
    sessionStorage.removeItem(DRAFT);
    sessionStorage.removeItem(RESULT);
  }, undefined);
  notify();
}
