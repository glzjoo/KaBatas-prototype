# Theft rules: items for lawyer review

Status: **approved by a lawyer at the 5 Dec 2026 meeting**, including items 8 and 9. The app's labels
are unchanged for now, so these items still show in `uncertainty.review`.
Prepared 23 Nov 2026 from primary texts read on Lawphil.
Rules live in `app/_lib/assessment/engine.ts` (`assessTheft`) and the questions in
`app/_lib/assessment/offenses.ts`. Tests: `app/_lib/assessment/tests/theft.test.ts`.

The app shows penalty numbers only for simple theft under Art. 309, pars. 1–6. It does not
compute the Art. 310 increase, the above-₱2.2M increment, or any robbery, carnapping or cattle
rustling penalty. Answers of "Hindi sigurado" never stand in for a fact; they make the result
conditional.

## Sources used

| Text | Source |
|---|---|
| Art. 308, 332 RPC | [Act No. 3815](https://lawphil.net/statutes/acts/act1930/act_3815_1930.html) |
| Art. 309 (penalties), Arts. 299, 302 | [RA 10951](https://lawphil.net/statutes/repacts/ra2017/ra_10951_2017.html), Secs. 79–81 |
| Art. 310 (current text) | [BP 71](https://lawphil.net/statutes/bataspam/bp1980/bp_71_1980.html) |
| Carnapping | [RA 10883](https://lawphil.net/statutes/repacts/ra2016/ra_10883_2016.html), Secs. 2(e), 3 |
| Cattle rustling | [PD 533](https://lawphil.net/statutes/presdecs/pd1974/pd_533_1974.html), Secs. 2, 8, 10 |

The Lawphil page for Act No. 3815 still shows the 1930 text of Arts. 309 and 310, so those two
articles are cited from RA 10951 and BP 71.

## 1. Verified against the statute (please confirm)

1. **Art. 309, pars. 1–6 brackets and durations** (`theftBrackets`). These are checked by a test
   against an independent copy of the values. Durations use Art. 27 and Art. 76 periods.
2. **Barangay referral** is offered only for pars. 5–6, where the maximum is 6 months or less, and
   only when both parties live in the same city (RA 7160, Sec. 408).
3. **Art. 332** covers spouses, ascendants, descendants and relatives by affinity in the same line.
   It covers siblings and siblings-in-law only if they live together. Other relatives are not
   exempt.

## 2. Interpretations that need review

| # | Rule in the app | Basis | Question for review |
|---|---|---|---|
| 1 | A domestic servant qualifies the theft without a separate trust question. | *People v. Mejares*, G.R. 225735 (2018) | Is "kasambahay" (household helper) the right lay description of "domestic servant"? *Viray* left open whether a daily-paid caretaker is one. |
| 2 | An employee or trusted person is only a **possible** Art. 310 case. This requires access to or custody of the property through that trust; otherwise it is simple theft. | *Viray v. People*, G.R. 205180 (2013); *Balicbalic v. People*, G.R. 256624 (2023) | Is the single question "nahawakan ba nila ang gamit dahil sa tiwala o trabaho nila?" an adequate proxy? |
| 3 | Property handed over only to hold for the owner (material possession) is theft, possibly qualified. Property handed over to sell, manage or pay with (juridical possession) is redirected to estafa. A loan is redirected to civil or estafa. | *Chua-Burce v. CA*, G.R. 109595 (2000); *Reside v. People*, G.R. 210318 (2020) | Are the three lay options a fair split between material and juridical possession? |
| 4 | Force upon things is robbery only when it is used to enter a building, or on a locked receptacle inside one. Force used outside without entering is theft. | Arts. 299, 302; *People v. Jaranilla*, G.R. L-28547 (1974) | Is a vehicle window or a bicycle lock correctly treated as "outside"? |
| 5 | Motor vehicles go to RA 10883. Large cattle go to PD 533. | RA 10883 Sec. 3; *People v. Bustinera*, G.R. 148233 (2004); PD 533 Sec. 10 | Vehicles excluded by RA 10883 Sec. 2(e) (e.g., farm-only tractors) are not asked about. How does PD 533 interact with the "large cattle" clause of Art. 310? |
| 6 | When the taker claims shared ownership or a right to the property, the result is conditional, with a possible lack of intent to gain. | *Pit-og v. People*, G.R. 76539 (1990) | *Pit-og* concerns a good-faith belief of ownership, not co-ownership as such. Is this framing acceptable? |
| 7 | When the value is unknown, the app shows all Art. 309 ranges and notes that the minimum (par. 6) may apply if value is unproven. | *Merida v. People*, G.R. 158182 (2008); *Viray*; *Mejares* | Is this note accurate enough for lay users? |
| 8 | **Added 7 Dec 2026.** For an acquaintance or a relative, the app asks "Pinagkakatiwalaan mo ba ang taong ito?" (from the 5 Dec lawyer meeting). Only if the answer is yes does it ask the existing question on access through trust, and a yes to both is treated like an employee: a possible Qualified Theft (Art. 310), penalty not computed. "Hindi sigurado" is listed as a missing fact. | Art. 310; *Viray v. People*, G.R. 205180 (2013); *Balicbalic v. People* (2023). Same sources the app already uses for employees. | Does grave abuse of confidence apply to an acquaintance or a relative who is trusted and had access, and is this question the right way to ask it? |
| 9 | **Added 9 Dec 2026.** Found property that was not returned is no longer treated as theft automatically. The app says it **may** be theft (Art. 308, second paragraph, no. 1) if the finder kept it to benefit from it, lists that as a fact the user may not know (so the result is conditional), and says the court looks at the circumstances. The penalty ranges are unchanged. | Art. 308, second paragraph, no. 1; the 5 Dec lawyer meeting | Is "itinago para pakinabangan" (kept to benefit from it) the right lay wording for intent to gain here? Should anything else be asked, e.g. whether the finder tried to find the owner or surrendered it to the authorities? |

## 3. Not computed (left for a later, reviewed version)

- **The Art. 310 penalty "next higher by two degrees".** Two SC decisions under RA 10951 give
  results: *Reside* (par. 3 → prisión mayor medium and maximum) and *Mejares* (par. 6 →
  prisión correccional medium and maximum). The other brackets, and the possibility of reclusión
  perpetua under the RA 10951 values, were not confirmed. No numbers are shown until counsel
  approves a graduation table (Arts. 61 and 65).
- **Art. 309, par. 1 above ₱2,200,000:** the maximum period plus one year per additional
  ₱1,000,000, capped at 20 years.
- **Art. 309, pars. 7–8:** the arresto menor variants. The app flags these as not considered when
  the value is ₱500 or less.
- **Robbery (Arts. 293–302), carnapping (RA 10883) and cattle rustling (PD 533) penalties.**
