# Robbery rules: items for lawyer review

Status: **not yet reviewed by counsel.** Prepared 8 Dec 2026 from Chloe's research pack
(`chloe-robbery`, prepared 7 Dec 2026). Rules live in `app/_lib/assessment/engine.ts`
(`assessRobbery`) and the questions in `app/_lib/assessment/offenses.ts` (`robbery`). Tests:
`app/_lib/assessment/tests/robbery.test.ts` and the "robbery computes nothing" block in
`invariants.test.ts`.

**KaBatas computes no robbery penalty.** Decided 7 Dec. For robbery the app asks the facts, says
"Maaaring Robbery" when they point that way, shows the article and its stored text, and refers the
person to PAO or a lawyer. There is no `robberyBrackets`, no peso threshold, and no penalty name or
duration anywhere in the code. Every robbery result has status `unsupported`, with no penalty and no
table. Answers of "Hindi sigurado" never stand in for a fact: they go in `uncertainty.missing`.

## Sources used

| Text | Source |
|---|---|
| Art. 293 (definition) | [Act No. 3815, Official Gazette](https://officialgazette.gov.ph/1930/12/08/act-no-3815-s-1930/) |
| Art. 294 (violence or intimidation), as amended | [RA 7659, Sec. 9, Supreme Court E-Library](https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/1787), which restates the whole article. [PD 767](https://lawphil.net/statutes/presdecs/pd1975/pd_767_1975.html) is a historical amendment only; its proviso is not part of the current text (item 13) |
| Art. 299 (inhabited house, public building, place of worship) | [RA 10951, Senate PDF](https://issuances-library.senate.gov.ph/sites/default/files/2022-10/ra%2010951.pdf), Sec. 79, pp. 36–37 |
| Art. 301 (inhabited house, public building, dependencies defined) | [Act No. 3815, Lawphil](https://www.lawphil.net/statutes/acts/act1930/act_3815_1930.html) |
| Art. 302 (uninhabited place, private building) | [RA 10951, Senate PDF](https://issuances-library.senate.gov.ph/sites/default/files/2022-10/ra%2010951.pdf), Sec. 80, pp. 37–38 |
| Death penalty | [RA 9346](https://lawphil.net/statutes/repacts/ra2006/ra_9346_2006.html) |
| Elements of Art. 293 | [Supreme Court E-Library decision](https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/21/64596) named in the pack (the pack does not give the case name; not cited in the app) |

Every article and paragraph number in the app comes from the pack. No number was added from memory
or from another source.

**How the text is stored.** One file per source in `legal-text/`, built word for word from the paste
files in `legal-text/paste/` (only the "ART. NNN." number is dropped, as for Art. 308):
`rpc_og.en.json` (Art. 293), `ra7659.en.json` (Art. 294), `ra10951_senate.en.json` (Arts. 299 and
302) and a new Art. 301 chunk in `rpc.en.json`. Each article has one source. The text is loaded into
the database only after Chloe confirms she compared each file with its source page; until then a
result shows only the source link.

## 1. Verified against the statute (please confirm)

1. **Art. 293** has the four elements the pack lists: a taking of personal property, belonging to
   another, with intent to gain, by violence or intimidation of a person or force upon a thing.
2. **Paragraph numbers the app cites** (from the pack): Art. 299(a) nos. 1–4, Art. 299(b) nos. 1–2,
   Art. 302 nos. 1–5. A fact that matches one is shown as "Art. 299(a), blg. 2 o Art. 302, blg. 2",
   because the app does not ask the building type.
   Art. 299(a) no. 4 (a fictitious name or pretending public authority) has no Art. 302 match.
3. **RA 9346.** Results that cite Art. 294 say that RA 9346 prohibits the death penalty, in all
   three languages. Death is never shown as an available penalty.

## 2. Interpretations that need review

| # | Rule in the app | Basis | Question for review |
|---|---|---|---|
| 1 | One gentle question asks whether anyone died, was seriously hurt, or was sexually abused. A "yes" or a "Hindi sigurado" ends the questions and shows a referral (PAO, police, support): "Hindi namin sinusuri ito". **Changed 9 Dec:** "Hindi sigurado" used to continue with the other questions; it now refers too, and is listed as a missing fact. Nothing else is asked per crime. | Pack sec. 5; Art. 294 | Is one combined question enough? Mutilation, arson, and detention or ransom are **not** asked separately, so the pack's referral for those cases only happens if the person answers "yes" to this question. Should they be added? |
| 2 | "Hurt", "threatened" and "weapon shown" are asked apart. Any one "yes", with the violence before or during the taking, gives "Maaaring Robbery". | Art. 293; pack sec. 5 | Are the three lay questions enough for the "violence or intimidation" element without inviting a legal conclusion? |
| 3 | Violence after the taking (for example while escaping), or at an unknown time, is not treated as shown. | Art. 293 | Does violence on the way out count as "in connection with" the taking? |
| 4 | A person who says they handed the item over still gets the violence questions. | Pack example 1 | Should handing something over under a threat ever be treated differently from a taking? |
| 5 | Force upon things is "Maaaring Robbery" when entry was by an opening not meant for entry, by breaking a wall, roof, floor, door or window, with a false key or tools, or by pretending authority; or when a locked receptacle was broken or carried off. | Arts. 299, 302 | Is an ordinary entrance with nothing forced correctly left "not clear"? |
| 6 | The building type, whether the offender was armed, the value, and dependencies are **not** asked, since they matter only for the penalty. | Pack secs. 3 and 5 | Confirm none of them changes whether robbery may apply. The Art. 299 / Art. 302 split is shown as "Art. 299 o 302". |
| 7 | Force used outside, without entering, is not asked or classified. | Art. 293; theft flow | Should a person who says they did not go inside be told "not shown" or sent to theft? |
| 8 | Unknown answers keep the result "Hindi pa malinaw kung Robbery". They are never proof of an element. | Pack sec. 6, item 11 | Which missing facts should block even a preliminary result, and which need only a caveat? Today an unknown timing blocks, and an unknown entry method does not when a locked receptacle was forced. |
| 9 | Mail matter and large cattle are not asked in this flow. | Pack item 9; Art. 302 | Should they be asked, or sent to a separate legal-review path? |
| 10 | The theft flow still ends at "Maaaring Robbery" for violence and break-ins. It now adds a step telling the person to choose "Palitan" and then Robbery. **Changed 9 Dec:** its text says robbery *may* apply ("maaaring Robbery ito"), not that it is robbery, and that KaBatas does not calculate the penalty yet. | Pack sec. 5; lawyer's feedback on headlines | **Kept as is for this review (decided 9 Dec).** A change to the flow (for example, checking harm in the theft flow or reclassifying in place) waits for the answers to this review, especially item 14. |
| 11 | **Changed 9 Dec:** Arts. 299 and 302 are now stored from the Senate's PDF of RA 10951, which reads "forced open outside the place of the robbery" in Art. 299(b) no. 2. Lawphil reads "forced upon"; its copy is no longer used for these two articles. | RA 10951, Secs. 79–80 (Senate PDF, pp. 36–38) | Confirm the Senate PDF wording matches the enrolled Act. |
| 12 | Art. 294 pars. 1–5 are not cited by paragraph. Any injury is only flagged for review, without a category. | Art. 294 as amended | Confirm the current text and how each injury category is described. |
| 13 | **Added 9 Dec; answered by Chloe's 8 Dec brief.** The stored Art. 294 text is RA 7659, Sec. 9 as the Supreme Court E-Library shows it. Chloe's brief: RA 7659, Sec. 9 restates the entire article, so the earlier PD 767 proviso to par. 2 ("when the robbery accompanied with rape is committed with the use of a deadly weapon or by two or more persons") is not part of the 1993 replacement and is **not appended**. The stored text is a single-source copy, not a composite of RA 7659 and PD 767. The app does not quote or apply the proviso. | RA 7659, Sec. 9 (SC E-Library); PD 767 (historical only) | Confirm that RA 7659, Sec. 9 replaced the whole article, so the PD 767 proviso no longer applies. |
| 14 | **Added 9 Dec.** Snatching ("hablot"): someone grabs a bag or phone with no threat and no injury. Today the classifier sends words like "snatch", "isnatch" and "inagaw" to theft, and the theft flow asks only whether there was violence or intimidation against a person. A snatching with neither ends as ordinary theft. Chloe's 8 Dec brief proposes instead that it be shown as **uncertain, lawyer review needed**: not theft and not robbery. In *Ablaza v. People* (G.R. No. 217722, September 26, 2018) and *People v. Concepcion* (G.R. No. 200922, July 18, 2012) the Court found violence or intimidation not proven on the facts and held the snatchings to be theft. The brief reads these as case-specific findings, not a rule that snatching is theft. Not changed in the app. | Art. 293; *Ablaza*; *Concepcion* (cited from Chloe's brief; not cited in the app) | If someone grabs a bag with no threat or injury, is that theft or robbery? Which facts a person can report separate a sudden taking from violence or intimidation? Should force used to keep the item while the owner resists count? |

## 3. Not computed (left for a later, reviewed version)

- All robbery penalties under Arts. 294–302, and any step up or down by degree.
- Armed or unarmed status, value thresholds, dependencies, and the degree of force.
- Any case with a death, rape or sexual abuse, serious physical injuries, intentional mutilation,
  arson, other injuries, or detention or ransom. These are referred, not classified.
- Complex crimes and interactions with other offenses.
- The effects of attempt, frustration, participation, aggravating or mitigating circumstances,
  accessory penalties, and the Indeterminate Sentence Law.
- The higher penalty for mail matter and large cattle.
- Any special-law offense that may fit the facts, such as carnapping.
