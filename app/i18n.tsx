"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { DEFAULT_LANG, isLang, messages, type Messages } from "./_lib/i18n/messages";
import { LANG_PENDING_ATTR, LANG_STORAGE_KEY } from "./_lib/i18n/script";
import type { Lang } from "./_lib/assessment/types";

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
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

type LanguageContext = { lang: Lang; setLang: (lang: Lang) => void; t: Messages };

const Context = createContext<LanguageContext>({ lang: DEFAULT_LANG, setLang: writeLang, t: messages[DEFAULT_LANG] });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => DEFAULT_LANG);

  useEffect(() => {
    document.documentElement.lang = lang;
    if (lang === readLang()) document.documentElement.removeAttribute(LANG_PENDING_ATTR);
  }, [lang]);

  return <Context value={{ lang, setLang: writeLang, t: messages[lang] }}>{children}</Context>;
}

export const useLanguage = () => useContext(Context);

export const useT = () => useContext(Context).t;
