"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "./_lib/theme/script";

const CHANGE = "kabatas:theme";

// The <head> script sets data-theme before paint, so the attribute is the source of truth.
function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.storageArea !== localStorage || (e.key !== THEME_STORAGE_KEY && e.key !== null)) return;
    applyTheme(e.newValue === "dark" ? "dark" : "light");
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
  applyTheme(theme);
  window.dispatchEvent(new Event(CHANGE));
}

/** The current theme. Server render and hydration see "light"; anything that must match the
 *  real theme on first paint should use the `dark:` variant in CSS instead. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "light");
}
