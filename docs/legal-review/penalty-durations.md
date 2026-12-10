# Penalty durations: check against Arts. 27 and 76

Status: **independent source verification complete.** The lawyer approved C with the theft and estafa
rules. A and B were sent to the lawyer on 10 Dec 2026; no reply yet.
Prepared 9 December 2026. Decisions A and B are verified against their sources (see below). The only change to the app is flag C (labels and
centavo bounds); durations are unchanged.

## Sources

| Text | Source | How it was obtained |
|---|---|---|
| Art. 27 (duration of each penalty) | [Act No. 3815, Book One, Lawphil](https://lawphil.net/statutes/acts/act1930/act_3815_1930b.html); as amended by [RA 7659, Sec. 21, Lawphil](https://lawphil.net/statutes/repacts/ra1993/ra_7659_1993.html) | Downloaded from the page on 9 Dec; cross-referenced with RA 7659 by Hanna. |
| Art. 76 (table of periods) | Act No. 3815, Book One, Lawphil (same page) | Checked against the page by Hanna, 9 Dec. Kept as published; two transcription errors confirmed (decision B). |
| People v. Ragudo, G.R. No. 267795, April 15, 2024 | [Supreme Court E-Library](https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/1/69468) | Checked against the E-Library by the team, 9 Dec (decision A). |
| Art. 309 (theft brackets) | `legal-text/paste/art-309.txt` (RA 10951, Sec. 81, Lawphil) | Pasted by the team. Compared with the Senate PDF of RA 10951, pp. 38–39: same amounts and penalty names. |
| Art. 315 (estafa brackets) | `legal-text/paste/art-315.txt` (RA 10951, Sec. 85, Lawphil) | Pasted by the team. Compared with the Senate PDF, pp. 41–44: same amounts and penalty names. |

The Art. 76 values used below, as printed on Lawphil:

| Penalty | Whole penalty | Minimum | Medium | Maximum |
|---|---|---|---|---|
| Arresto mayor | "From 1 month and 1 day to months." (sic) | From 1 to 2 months | From 2 months and 1 day to 4 months | From 4 months and 1 day to 6 months |
| Prision correccional | From 6 months and 1 day to 6 years | From 6 months and 1 day to 2 years and 4 months | From 2 years, 4 months and 1 day to 4 years and 2 months | From 4 years, 2 months and 1 day to 6 years |
| Prision mayor | From 6 years and 1 day to 12 years | From 6 years and 1 day to 8 years | From 8 years and 1 day to 10 years | From 10 years and 1 day to 12 years |

Art. 27 gives arresto mayor as "from one month and one day to six months".

## Durations

"Expected" is built only from the periods in the table above: the start of the lowest period
named to the end of the highest. Arresto mayor starts at 1 month and 1 day, from Art. 27
(decision B). `tests/durations.test.ts` repeats this for every bracket: it holds its own copy of
the table and works out each range from the bracket's penalty name, so a duration that does not
follow its penalty name fails the test. "Implemented" is `theftBrackets` and `estafaBrackets` in
`app/_lib/assessment/offenses.ts`; the `expected` copies in `theft.test.ts` and `estafa.test.ts`
hold the same values.

| Offense and value | Statutory penalty | Expected duration | Implemented duration | Source | Result |
|---|---|---|---|---|---|
| Theft, ₱500 or less | Arresto mayor, minimum and medium | **1 month** (Art. 76) or **1 month and 1 day** (Art. 27) to 4 months | 1 month and 1 day to 4 months | Art. 309 par. 6; Art. 27; Ragudo | Match (decision A) |
| Theft, over ₱500 to ₱5,000 | Arresto mayor, full extent | 1 month and 1 day to 6 months | 1 month and 1 day to 6 months | Art. 309 par. 5; Art. 27 | Match |
| Theft, over ₱5,000 to ₱20,000 | Arresto mayor medium to prisión correccional minimum | 2 months and 1 day to 2 years and 4 months | 2 months and 1 day to 2 years and 4 months | Art. 309 par. 4; Art. 76 | Match |
| Theft, over ₱20,000 to ₱600,000 | Prisión correccional, minimum and medium | 6 months and 1 day to 4 years and 2 months | 6 months and 1 day to 4 years and 2 months | Art. 309 par. 3; Art. 76 | Match |
| Theft, over ₱600,000 to ₱1,200,000 | Prisión correccional, medium and maximum | 2 years, 4 months and 1 day to 6 years | 2 years, 4 months and 1 day to 6 years | Art. 309 par. 2; Art. 76 | Match |
| Theft, over ₱1,200,000 to ₱2,200,000 | Prisión mayor, minimum and medium | 6 years and 1 day to 10 years | 6 years and 1 day to 10 years | Art. 309 par. 1; Art. 76 | Match |
| Estafa, ₱40,000 or less | Arresto mayor, medium and maximum | 2 months and 1 day to 6 months | 2 months and 1 day to 6 months | Art. 315 4th; Art. 76 | Match |
| Estafa, over ₱40,000 to ₱1,200,000 | Arresto mayor maximum to prisión correccional minimum | 4 months and 1 day to 2 years and 4 months | 4 months and 1 day to 2 years and 4 months | Art. 315 3rd; Art. 76 | Match |
| Estafa, over ₱1,200,000 to ₱2,400,000 | Prisión correccional, minimum and medium | 6 months and 1 day to 4 years and 2 months | 6 months and 1 day to 4 years and 2 months | Art. 315 2nd; Art. 76 | Match |
| Estafa, over ₱2,400,000 to ₱4,400,000 | Prisión correccional maximum to prisión mayor minimum | 4 years, 2 months and 1 day to 8 years | 4 years, 2 months and 1 day to 8 years | Art. 315 1st; Art. 76 | Match |

All 10 match. Theft ₱500 or less matches by decision A (Art. 27, as amended by RA 7659; People v. Ragudo).

## Flags and decisions

Decision A was made by Hanna, decision B by Hanna and Chloe, and decision C by Hanna, all on
9 December 2026. The attorney approved C with the theft and estafa rules. Independent source
verification of A and B is complete; attorney review of A and B is pending.

**A. Start of arresto mayor in its minimum period.** Art. 27 starts arresto mayor at "one month
and one day". The Art. 76 table on Lawphil starts its minimum period at "1 to 2 months".
*Decision:* keep 1 month and 1 day to 4 months for ordinary theft of ₱500 or less under
Art. 309 par. 6, from Art. 27 as amended by [RA 7659, Sec. 21](https://lawphil.net/statutes/repacts/ra1993/ra_7659_1993.html). *Verified 9 Dec:* People v. Ragudo, G.R. No. 267795, April 15, 2024, was checked
independently against the [Supreme Court E-Library](https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/1/69468)
and explicitly confirms this range. *Change:* none. The app already uses this range; the case is
recorded here and not yet added to the app's sources.

**B. Lawphil transcription of Art. 76.** Two apparent transcription errors in the arresto mayor
row:
1. The whole-penalty cell reads "From 1 month and 1 day to months." The number of months is
   missing. Art. 27 gives "six months".
2. The minimum period reads "From 1 to 2 months". Art. 27 starts arresto mayor at "one month and
   one day".

*Verified 9 Dec:* Hanna checked the Art. 76 table on Lawphil and confirmed both errors; Chloe
confirmed the decision.
*Decision:* keep the Lawphil Art. 76 text unchanged, document both errors here, and use Art. 27
(as amended by RA 7659) for the full duration of arresto mayor. *Change:* none in the app.

**C. Amounts with centavos.** The statute says "over ₱500", "over ₱5,000", "over ₱40,000" and so
on; the old labels ("₱501 – ₱5,000") left out amounts like ₱500.50. *Decision and change (9 Dec):*
- Labels now follow the statute: "higit ₱500 hanggang ₱5,000" (English "over ₱500 up to
  ₱5,000", Hiligaynon "labaw sa ₱500 tubtob sa ₱5,000"). A choice starts with a capital. The
  lowest brackets keep "₱500 pababa" and "₱40,000 pababa". Same for theft and estafa.
- Each bracket now holds its bounds in whole centavos (`over`, `upTo`). `bracketForAmount()`
  places an amount: over `over`, not over `upTo`. It refuses a fraction of a centavo instead of
  rounding. The app does not use it yet: the person still picks a label.
- `tests/amounts.test.ts` checks every statutory boundary and the amount one centavo above it,
  that the brackets leave no gap, and that each label names the same amounts as its bounds.
- The bounds were added to `theftBrackets`, `estafaBrackets` and the `expected` copies in
  `theft.test.ts` and `estafa.test.ts` in one step, all from `legal-text/paste/art-309.txt` and
  `art-315.txt`. They are not independent of each other; the boundary tests are the check.

## Boundary values

Each statutory boundary goes to the bracket below it ("does not exceed"). The next bracket starts
just over it ("over" / "more than").

| Value | Bracket the law gives | Bracket the app offers | Result |
|---|---|---|---|
| Theft ₱500 | par. 6 | "₱500 pababa" | Match |
| Theft ₱500.01 | par. 5 | "higit ₱500 hanggang ₱5,000" | Match |
| Theft ₱5,000 / ₱5,000.01 | par. 5 / par. 4 | "higit ₱500 hanggang ₱5,000" / "higit ₱5,000 hanggang ₱20,000" | Match |
| Theft ₱20,000 / ₱20,000.01 | par. 4 / par. 3 | Matching labels | Match |
| Theft ₱600,000 / ₱600,000.01 | par. 3 / par. 2 | Matching labels | Match |
| Theft ₱1,200,000 / ₱1,200,000.01 | par. 2 / par. 1 | Matching labels | Match |
| Theft ₱2,200,000 / over | par. 1 / par. 1 plus increments | "higit ₱1,200,000 hanggang ₱2,200,000" / "Higit ₱2,200,000" (not computed) | Match |
| Estafa ₱40,000 / ₱40,000.01 | 4th / 3rd | "₱40,000 pababa" / "higit ₱40,000 hanggang ₱1,200,000" | Match |
| Estafa ₱1,200,000 / ₱1,200,000.01 | 3rd / 2nd | Matching labels | Match |
| Estafa ₱2,400,000 / ₱2,400,000.01 | 2nd / 1st | Matching labels | Match |
| Estafa ₱4,400,000 / over | 1st / 1st plus increments | "higit ₱2,400,000 hanggang ₱4,400,000" / "Higit ₱4,400,000" (not computed) | Match |
| ₱500.01, ₱5,000.01, ₱40,000.01 and the like | The bracket above | The bracket above ("higit …") | Match since C |

Between brackets, each range starts 1 day after the end of the period below it (e.g. 4 months,
then 4 months and 1 day), as in Art. 76.

## Other provisions the app relies on or leaves out

These are named only. Their text has not been pasted, so nothing here is a value.

| Provision | Why it matters | Needed for |
|---|---|---|
| Art. 25 | Lists the penalties and their classes | Confirming the penalty names the app shows |
| Art. 64 | How a court picks the period within a range | The app shows the whole range and says the court decides; reviewer to confirm that is enough |
| Act No. 4103 (Indeterminate Sentence Law) | The sentence actually imposed is a minimum and a maximum, not one range | Same as Art. 64 |
| Art. 77 | Periods of penalties made of more than one penalty | Ranges that cross two penalties (theft par. 4, estafa 3rd and 1st) |
| Art. 310 and Art. 61 | Qualified theft, two degrees higher | Not computed; would need these |
| Art. 309 par. 1 and Art. 315 1st, second clauses | One year added per ₱1,000,000 or ₱2,000,000 over the top bracket | Not computed |
| Art. 309 pars. 7–8 | Special cases | Not computed |

## Still to do

1. Hanna's own check of the RA 10951 tables: skipped by Hanna, 9 Dec. The tables were compared
   with Lawphil and the Senate PDF, but not by a person.
2. ~~Check the Art. 76 table and confirm decision B.~~ Done 9 Dec, by Hanna on Lawphil.
3. ~~Check G.R. No. 267795 for decision A.~~ Done 9 Dec, against the Supreme Court E-Library.
4. ~~Verify the remaining durations.~~ Done 9 Dec: all 10 follow Art. 76 and Art. 27
   (`tests/durations.test.ts`).
5. Attorney review of decisions A, B and C. Step 5 is complete after that.
