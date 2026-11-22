import type { Duration, Lang } from "./types";

const units: Record<Lang, Record<keyof Duration, [string, string]>> = {
  fil: { y: ["taon", "taon"], m: ["buwan", "buwan"], d: ["araw", "araw"] },
  en: { y: ["year", "years"], m: ["month", "months"], d: ["day", "days"] },
  hil: { y: ["tuig", "tuig"], m: ["bulan", "bulan"], d: ["adlaw", "adlaw"] },
};

function formatUnit(n: number, key: keyof Duration, lang: Lang) {
  const [one, many] = units[lang][key];
  const word = n === 1 ? one : many;
  if (lang === "hil") return `${n} ka ${word}`;
  // Filipino linker after numerals read as consonant-final words (apat, anim, siyam)
  if (lang === "fil" && [4, 6, 9].includes(n % 10) && n < 10) return `${n} na ${word}`;
  return `${n} ${word}`;
}

function joinWithAnd(parts: string[], lang: Lang) {
  if (parts.length <= 1) return parts.join("");
  const and = lang === "fil" ? "at" : lang === "en" ? "and" : "kag";
  return `${parts.slice(0, -1).join(", ")} ${and} ${parts[parts.length - 1]}`;
}

export function formatDuration(d: Duration, lang: Lang = "fil") {
  const parts = (["y", "m", "d"] as const)
    .filter((k) => d[k])
    .map((k) => formatUnit(d[k]!, k, lang));
  return joinWithAnd(parts, lang);
}

export function formatRange(min: Duration, max: Duration, lang: Lang = "fil") {
  const to = lang === "fil" ? "hanggang" : lang === "en" ? "to" : "tubtob";
  return `${formatDuration(min, lang)} ${to} ${formatDuration(max, lang)}`;
}
