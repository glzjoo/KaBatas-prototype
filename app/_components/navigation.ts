"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore, type ComponentType, type SVGProps } from "react";
import { offenses, pruneAnswers } from "../_lib/assessment/offenses";
import { toQuery } from "../_lib/assessment/params";
import {
  clearAssessment,
  readDraft,
  readDraftOffense,
  readResult,
  subscribeAssessment,
} from "../_lib/assessment/storage";
import { lawsHref } from "../_lib/guide";
import { Book, Clipboard, Pen, Scale } from "./icons";

// Navigation shared by the icon rail, the mobile drawer and in-page buttons, so they all use
// the same routes, active states and "Bagong tanong" behavior.

export type NavItem = {
  id: "new" | "assessment" | "results" | "laws";
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  active: boolean;
  /** A route to link to; absent for actions (onSelect) and unavailable items. */
  href?: string;
  onSelect?: () => void;
  /** Shown instead of a link when the destination has nothing to show yet. */
  unavailable?: string;
};

// sessionStorage doesn't exist on the server.
const getServerSnapshot = () => null;

export function useAssessmentState() {
  const resultQuery = useSyncExternalStore(subscribeAssessment, readResult, getServerSnapshot);
  const draftOffense = useSyncExternalStore(subscribeAssessment, readDraftOffense, getServerSnapshot);
  return { resultQuery, draftOffense };
}

/** True when the draft has answers that haven't produced the saved result yet. */
function hasUnfinishedAssessment() {
  const d = readDraft();
  if (!d || Object.keys(d.answers).length === 0) return false;
  const answers = pruneAnswers(offenses[d.offense], d.answers);
  return readResult() !== toQuery({ offense: d.offense, via: d.via, answers });
}

/**
 * "Bagong tanong": forget the current assessment and go back to the composer. Returns false
 * when the user declines to discard an unfinished assessment.
 */
export function useStartNew() {
  const pathname = usePathname();
  const router = useRouter();
  return () => {
    if (
      hasUnfinishedAssessment() &&
      !window.confirm("May hindi pa tapos na pagsusuri. Buburahin ito para magsimula ng bago. Ituloy?")
    ) {
      return false;
    }
    clearAssessment();
    if (pathname === "/") document.getElementById("q")?.focus();
    else router.push("/");
    return true;
  };
}

export function useNavItems(): NavItem[] {
  const pathname = usePathname();
  const startNew = useStartNew();
  const { resultQuery } = useAssessmentState();

  return [
    { id: "new", label: "Bagong tanong", Icon: Pen, active: pathname === "/", onSelect: startNew },
    {
      id: "assessment",
      label: "Kasalukuyang pagsusuri",
      Icon: Clipboard,
      active: pathname.startsWith("/assessment"),
      href: "/assessment",
    },
    {
      id: "results",
      label: "Resulta",
      Icon: Scale,
      active: pathname.startsWith("/results"),
      ...(resultQuery
        ? { href: `/results?${resultQuery}` }
        : { unavailable: "Wala pang resulta. Tapusin muna ang pagsusuri." }),
    },
    { id: "laws", label: "Mga batas", Icon: Book, active: pathname.startsWith(lawsHref.page), href: lawsHref.page },
  ];
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** Whether a media query matches. The server render assumes it does (a wide desktop window). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    subscribeToResize,
    () => window.matchMedia(query).matches,
    () => true,
  );
}
