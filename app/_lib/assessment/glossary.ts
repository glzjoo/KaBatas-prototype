// Plain-Filipino meanings for legal terms shown on the results page.
// Durations are from Art. 27 RPC; the three periods are from Art. 76 RPC.
export const glossary = {
  "arresto menor": "Pagkakakulong nang 1 hanggang 30 araw (Art. 27).",
  "arresto mayor": "Pagkakakulong nang 1 buwan at 1 araw hanggang 6 na buwan (Art. 27).",
  "prisión correccional": "Pagkakakulong nang 6 na buwan at 1 araw hanggang 6 na taon (Art. 27).",
  "prisión mayor": "Pagkakakulong nang 6 na taon at 1 araw hanggang 12 taon (Art. 27).",
  periods:
    "Hinahati ng batas ang bawat parusa sa tatlong magkakasunod na bahagi: minimum (pinakamababa), medium (gitna), at maximum (pinakamataas) (Art. 76).",
  statutory:
    "Ang saklaw ng parusang nakasulat sa batas para sa paglabag na ito. Hindi ito ang tiyak na sentensya: ang korte pa rin ang magpapasya batay sa ebidensya, sa mga pangyayaring nagpapabigat o nagpapagaan, at sa iba pang batas gaya ng Indeterminate Sentence Law.",
  provision:
    "Ang tiyak na bahagi ng batas na pinagbatayan. Halimbawa, ang “Art. 309, par. 4” ay ang ika-4 na talata ng Artikulo 309 ng Revised Penal Code.",
  "RA 10951":
    "Batas noong 2017 na nag-update sa mga halaga ng pera sa Revised Penal Code, kasama ang mga halagang nagtatakda ng parusa sa pagnanakaw at estafa.",
} as const;

type PenaltyTerm = "arresto menor" | "arresto mayor" | "prisión correccional" | "prisión mayor";

/** Splits a penalty name into plain text and recognised penalty terms, for inline explanations. */
export function splitPenaltyTerms(name: string): (string | { term: PenaltyTerm; text: string })[] {
  return name
    .split(/(arresto menor|arresto mayor|prisión correccional|prisión mayor)/i)
    .filter(Boolean)
    .map((part) => {
      const term = part.toLowerCase() as PenaltyTerm;
      return term in glossary ? { term, text: part } : part;
    });
}
