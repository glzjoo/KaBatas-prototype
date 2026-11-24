import { DEFAULT_LANG, langs } from "./messages";

// Plain module (not "use client") so the root layout, a Server Component, can inline it.
export const LANG_STORAGE_KEY = "kabatas:lang";
export const LANG_PENDING_ATTR = "data-lang-pending";

// Runs in <head> before the first paint. The server HTML is in DEFAULT_LANG, so if another
// language is saved, hide the page until React has re-rendered in it (LanguageProvider
// removes the attribute). The timeout shows the page anyway if the app never loads.
export const languageScript = `(function(){try{var l=localStorage.getItem(${JSON.stringify(LANG_STORAGE_KEY)});if(${JSON.stringify(langs)}.indexOf(l)>-1&&l!==${JSON.stringify(DEFAULT_LANG)}){var h=document.documentElement;h.lang=l;h.setAttribute(${JSON.stringify(LANG_PENDING_ATTR)},"");setTimeout(function(){h.removeAttribute(${JSON.stringify(LANG_PENDING_ATTR)})},3000)}}catch(e){}})()`;
