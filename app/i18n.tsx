"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { DEFAULT_LANG, isLang, messages, type Messages } from "./_lib/i18n/messages";
import { LANG_PENDING_ATTR, LANG_STORAGE_KEY } from "./_lib/i18n/script";
import type { Lang } from "./_lib/assessment/types";

// The language choice is not personal data, so unlike the story it may live in localStorage.
const CHANGE = "kabatas:lang";

function readLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(v) ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function writeLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Storage disabled: the choice still applies for this page view.
  }
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  // Other tabs.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerLang = () => DEFAULT_LANG;

type LanguageContext = { lang: Lang; setLang: (lang: Lang) => void; t: Messages };

const Context = createContext<LanguageContext>({ lang: DEFAULT_LANG, setLang: writeLang, t: messages[DEFAULT_LANG] });

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Hydrates with the server's language (no mismatch), then re-renders with the saved one.
  const lang = useSyncExternalStore(subscribe, readLang, getServerLang);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    // Reveal only once the saved language has been rendered.
    if (lang === readLang()) html.removeAttribute(LANG_PENDING_ATTR);
  }, [lang]);

  return <Context value={{ lang, setLang: writeLang, t: messages[lang] }}>{children}</Context>;
}

export const useLanguage = () => useContext(Context);

export const useT = () => useContext(Context).t;
