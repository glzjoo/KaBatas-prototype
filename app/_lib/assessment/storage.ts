import { isOffenseId } from "./offenses";
import type { Answers, OffenseId, Via } from "./types";

/*
 * sessionStorage only: cleared when the tab closes, never sent to a server.
 * The free-text scenario lives here (not in the URL) to avoid keeping it in history or logs.
 */
const SCENARIO = "kabatas:scenario";
const DRAFT = "kabatas:draft";
const RESULT = "kabatas:result"; // query string of the last results page, for the "Resulta" nav item

export type Draft = { offense: OffenseId; via: Via; answers: Answers; step: number };

// sessionStorage throws in some private-browsing modes and when storage is disabled.
function tryStorage<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

// sessionStorage fires no event in the tab that wrote it, so writes announce themselves for
// components that read it with useSyncExternalStore (navigation, the Gabay panel).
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

/** Offense of the in-progress draft; a plain string so it is a stable useSyncExternalStore snapshot. */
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
