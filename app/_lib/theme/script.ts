// Plain module (not "use client") so the root layout, a Server Component, can inline it.
export const THEME_STORAGE_KEY = "kabatas:theme";
export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];

// Light is the default for everyone; the OS setting is deliberately ignored. Only a saved
// "dark" changes it. Runs in <head> before the first paint so dark mode never flashes light.
export const themeScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark")document.documentElement.dataset.theme="dark"}catch(e){}})()`;
