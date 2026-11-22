import type { OffenseId } from "./types";

/**
 * Deterministic keyword matcher (Filipino, English, Hiligaynon). No AI.
 * Returns null when nothing matches, which shows the unsupported-case state.
 */
const keywords: Record<OffenseId, string[]> = {
  theft: [
    "nakaw", "nanakaw", "ninakaw", "nanakawan", "nagnakaw", "magnanakaw",
    "dukot", "dinukot", "nadukutan", "snatch", "isnatch", "inagaw",
    "stolen", "stole", "theft", "steal", "robbed", "kawat", "ginkawat", "gin-kawat",
  ],
  estafa: [
    "utang", "inutang", "pautang", "pinautang", "hindi binayaran", "di binayaran",
    "hindi nagbayad", "ayaw magbayad", "estafa", "scam", "na-scam", "nascam",
    "niloko", "naloko", "panloloko", "tumalbog", "tseke", "bounced",
    "swindle", "debt", "ginlimbongan", "limbong",
  ],
  noise: [
    "ingay", "maingay", "videoke", "karaoke", "malakas ang tugtog", "sound system",
    "noise", "noisy", "loud", "gahod", "magahod",
  ],
};

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function classify(text: string): OffenseId | null {
  const t = ` ${normalize(text)} `;
  let best: OffenseId | null = null;
  let bestScore = 0;
  for (const [id, words] of Object.entries(keywords) as [OffenseId, string[]][]) {
    const score = words.filter((w) => t.includes(w)).length;
    if (score > bestScore) {
      best = id;
      bestScore = score;
    }
  }
  return best;
}
