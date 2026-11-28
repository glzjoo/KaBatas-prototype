# English and Hiligaynon translations: items for review

Status: **not yet reviewed by counsel or a native Hiligaynon speaker.** Prepared 24 Nov 2026.

The Filipino text of the questions, results, next steps and glossary is the original. The
English (`en`) and Hiligaynon (`hil`) versions are drafted translations of it. They live next to
the Filipino as `LocalizedText` in `app/_lib/assessment/offenses.ts`, `engine.ts` and
`next-steps.ts`. The settings page and the result's language switch label them as drafts.

## What is protected by tests

- **Numbers.** `tests/translations.test.ts` walks the data and every reachable result. It fails if
  an English or Hiligaynon text has different numbers from its Filipino (peso amounts, durations,
  article, section and paragraph numbers, years).
- **Bracket labels and penalty names.** These are never retyped. `localizeBracketText()` only swaps
  the Filipino connecting words:

  | Filipino | English | Hiligaynon |
  |---|---|---|
  | `pababa` (₱500 pababa) | or less | pakubos |
  | `at` (minimum at medium) | and | kag |
  | `hanggang` | to | tubtob sa |
  | `buong saklaw` | full range | bug-os nga sakop |

  Please confirm these four swaps.
- **Fallback to Filipino.** The same test fails if a translated sentence is just the Filipino
  copied over.

These tests cannot tell whether a translation means the same thing as the Filipino. That is
what this review is for.

## 1. English wording that may change the legal meaning

| # | Filipino | English | Question |
|---|---|---|---|
| 1 | Maaaring Qualified Theft / Posibleng pagnanakaw | May be Qualified Theft / Possible theft | Is the difference between the two headlines clear in English? |
| 2 | … ayon sa RA 10951 / ayon sa BP 71 | … as amended by RA 10951 / BP 71 | "Ayon sa" literally means "according to". Is "as amended by" correct for each citation? |
| 3 | Batayang parusa sa Art. 309 (bago itaas) | Base penalty under Art. 309 (before raising) | Is this an acceptable description of the unraised Art. 309 range? |
| 4 | estafa sa pang-aabuso ng tiwala / sa panlilinlang | estafa by abuse of confidence / by deceit | Do these match the Art. 315 modes as cited? |
| 5 | Ako ang naagrabyado | I was wronged | Role label on the next-steps switch. |

## 2. Hiligaynon legal terms to confirm

| Filipino | Hiligaynon used | Note |
|---|---|---|
| pananagutan (liability) | salabton | Used for both criminal and civil liability (Art. 332). |
| karapatan | kinamatarong | |
| ipinagkatiwala / pagkakatiwala | ginsalig / pagsalig | Material vs. juridical possession questions. |
| pangasiwaan | dumalahan | |
| antas (degree of penalty) | ang-ang | Art. 310 "two degrees higher". |
| halaga | kantidad (amounts, estafa) / balor (value of property, theft) | The shared "Halaga" summary label uses *kantidad* for both offenses. |
| kasunduan | kasugtanan | |
| patunay | pamatuod | |
| paniningil | pagsingil | |
| kasambahay | Kasambahay (bulig sa balay) | Same word in both languages, so a gloss was added. See theft review item 1. |
| malalaking hayop | dalagku nga sapat | PD 533. |
| tsekeng tumalbog | tseke nga nag-bounce | |
| malamang sibil na usapin | daw sibil nga kaso | |
| blg. | num. | e.g. Art. 332, num. 3 |
| talata | parapo | e.g. Art. 308, ikaduha nga parapo |
| biyenan / manugang | ugangan / umagad | Art. 332 relatives. |
| pinsan / pamangkin | pakaisa / hinablos | |
| pinagsasaluhan o pinagtatalunang pag-aari | ginapaambitan ukon ginabaisan nga pagpanag-iya | Theft review item 6. |
| huwag galawin ang pinangyarihan | indi paghulagon ang lugar sang natabo | |

Short labels that are still identical to the Filipino on purpose: "Magpa-blotter", "Small claims
sa korte", and citations such as "Revised Penal Code" or "RA 10883".
