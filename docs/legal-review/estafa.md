# Estafa rules: items for lawyer review

Status: **approved by a lawyer at the 5 Dec 2026 meeting.** The app's labels are unchanged for now, so
these items still show in `uncertainty.review`.
Prepared 23 Nov 2026. Rules live in
`app/_lib/assessment/engine.ts` (`assessEstafa`) and the questions and `estafaBrackets` in
`app/_lib/assessment/offenses.ts`. Tests: `app/_lib/assessment/tests/estafa.test.ts`.

The app shows penalty numbers only for estafa by abuse of confidence (par. 1(b)) or by deceit
(par. 2(a)) under Art. 315's four general brackets (1st–4th), up to ₱4,400,000. It does not compute
the above-₱4,400,000 increment, the separate penalty scale for bounced checks (par. 2(d)), or any
BP 22 penalty. A plain unpaid loan is shown as a civil matter, not estafa. The amount answer
"Hindi ko alam" shows every bracket instead of one.

## Sources used

| Text | Source |
|---|---|
| Art. 315 as amended (brackets, penalty names, excess rule, modes 1–3) | RA 10951, Sec. 85: [Senate LDR](https://issuances-library.senate.gov.ph/legislative-issuance/republic-act-no-10951) (cited); text read from [Lawphil](https://lawphil.net/statutes/repacts/ra2017/ra_10951_2017.html) |
| Durations of each penalty and its periods | Arts. 27 and 76 RPC, using the values typed by hand in `theft.test.ts` |
| No imprisonment for debt (loan path) | [1987 Constitution](https://lawphil.net/consti/cons1987.html), Art. III, Sec. 20 |
| Barangay conciliation | [RA 7160](https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html), Sec. 408 |
| Bounced checks | BP 22 is named in the result, but there is no source link for it |

The Senate site blocks automated access, so the Sec. 85 text was read from the Lawphil copy and
quoted line by line in `estafa.test.ts`. **Someone should spot-check the peso amounts and
penalty names against the Senate copy.**

Lawphil's page for Act No. 3815 still shows the **pre-2017 text of Art. 315** (brackets of 200,
6,000, 12,000 and 22,000 pesos). Since 24 Nov 2026, results that cite Art. 315 link only RA 10951,
which re-enacts the whole article (see review item 9).

## 1. Checked against the statute (please confirm)

1. **Art. 315, 1st–4th brackets** (`estafaBrackets`). A test compares the clause, peso range,
   penalty name and duration of every bracket against an independent copy transcribed from
   Sec. 85. They match:

   | Bracket | Amount | Penalty (Sec. 85) | Range shown |
   |---|---|---|---|
   | 4th | ₱40,000 or less | arresto mayor, medium and maximum | 2 months 1 day to 6 months |
   | 3rd | over ₱40,000 up to ₱1,200,000 | arresto mayor maximum to prisión correccional minimum | 4 months 1 day to 2 years 4 months |
   | 2nd | over ₱1,200,000 up to ₱2,400,000 | prisión correccional, minimum and medium | 6 months 1 day to 4 years 2 months |
   | 1st | over ₱2,400,000 up to ₱4,400,000 | prisión correccional maximum to prisión mayor minimum | 4 years 2 months 1 day to 8 years |

2. **Above ₱4,400,000.** The app's wording ("one more year for every ₱2,000,000 over, up to
   20 years") matches Sec. 85, and a test checks it. The app does not compute it.
3. **Durations.** The period boundaries are those already used for theft. Arresto mayor's
   periods (1m1d–2m, 2m1d–4m, 4m1d–6m) are **not equal thirds**, even though `theft.test.ts`
   describes Art. 76 as "three equal periods". Prisión mayor's minimum period was taken to end
   at 8 years (equal thirds of 6y1d–12y). Please confirm both against the Art. 76 table.
4. **Barangay referral** applies only to the 4th bracket (maximum of 6 months), and only when
   both parties live in the same city (RA 7160, Sec. 408). The Sec. 85 text for the 1st–4th
   brackets sets imprisonment only, so the ₱5,000 fine limit in Sec. 408 does not come into play.

## 2. Interpretations that need review

| # | Rule in the app | Basis | Question for review |
|---|---|---|---|
| 1 | "Pautang" (a loan) is a **civil** matter, whatever the amount. No penalty is shown, and since 24 Nov 2026 the amount isn't asked. | Const. Art. III, Sec. 20 | Sec. 85, par. 2 covers false pretenses "executed prior to or simultaneously with the commission of the fraud". A loan obtained by such deceit is forced into either "loan" (civil) or "deceit" (estafa). Is that split fair to lay users? |
| 2 | "Ipinagkatiwala para sa tiyak na layunin" (entrusted for a specific purpose) maps to **par. 1(b)**. | Sec. 85, par. 1(b): "received … in trust or on commission, or for administration, or under any other obligation involving the duty to make delivery of or to return the same" | Is the lay wording, with its examples (buying for me, sending, selling for me), an adequate proxy for 1(b)? |
| 3 | "Nagbigay ako dahil sa kasinungalingan" (I gave because of a lie) maps to **par. 2(a)**. Pars. 1(a), 1(c), 2(b), 2(c) and 3(a)–(c) are not told apart. | Sec. 85: "in the four cases mentioned, the fraud be committed by any of the following means" | All of these use the same 1st–4th brackets, except 2(c), which says "the maximum period of the penalty". Is lumping them under 2(a) acceptable, and should 2(c) be asked about? |
| 4 | The trust option doesn't ask whether the person received **material** or **juridical** possession. | Theft rules: *Chua-Burce v. CA*, G.R. 109595 (2000) | Someone entrusted with cash only to hold it (for example a cashier) is qualified theft in the theft flow, but estafa here. Should estafa ask the same question, or send that case to theft? |
| 5 | A **bounced check** is out of scope. The result names BP 22 and par. 2(d), shows no penalty, and says the penalty is "iba at mas mabigat" (different and heavier). | Sec. 85, par. 2(d) has its own scale (prisión mayor minimum for ₱40,000 or less, up to reclusion perpetua above ₱8,800,000) | Is "different and heavier" accurate for both BP 22 and 2(d)? Should the result explain how the two differ, and if so, how? |
| 6 | The result says **demand** (paniningil) doesn't change the penalty range but is important evidence. | Not tied to a provision | Is this framing accurate for 1(b) and 2(a)? |
| 7 | **Unknown amount** shows all four brackets, with no note about what applies if the amount isn't proven. | none | Theft cites *Merida v. People* for this. Is there an equivalent rule for estafa that the result should mention? |
| 8 | The above-₱4.4M result reuses wording that says the penalty is "iba at mas mabigat" and "wala pa sa aming datos" (different, heavier, not in our dataset). | Sec. 85, 1st (excess rule) | It is still Art. 315, 1st, not another offense. Should it be worded as "not computed yet" instead? |
| 9 | **Done 24 Nov 2026:** results that cite Art. 315 (estafa, and theft's redirects to estafa) link RA 10951, Sec. 85 instead of Lawphil's Act 3815 page, which shows the **pre-2017** amounts. Same approach as theft for Arts. 309–310. | RA 10951, Sec. 85 re-enacts all of Art. 315 | Is citing Art. 315 only through RA 10951 acceptable? |
| 10 | **Done 24 Nov 2026:** every estafa result now lists its unconfirmed interpretations in `uncertainty.review`, shown on the results screen as awaiting lawyer review (items 1–8 above, worded in Filipino in `estafaReview`, `engine.ts`). | CLAUDE.md | Is the Filipino wording of each item accurate? |
| 11 | **Changed 24 Nov 2026:** "Nakatira ba kayo sa iisang lungsod o bayan?" is asked only for a loan or for the 4th bracket (the only one that can go to the barangay). A "Hindi ko alam" answer is listed as a missing fact ("Kung oo, karaniwang dadaan muna sa Lupong Tagapamayapa…"), and it doesn't change the offense or penalty shown. | RA 7160, Sec. 408 | Is it right that an unknown city only affects barangay referral, and not whether the result is estafa? |

## 3. Not computed (left for a later, reviewed version)

- **Above ₱4,400,000:** the 1st-bracket penalty in its maximum period, plus one year per
  additional ₱2,000,000, capped at 20 years. Sec. 85 also says the penalty "shall be termed
  prisión mayor or reclusion temporal" in such cases.
- **Par. 2(d) bounced checks:** the separate five-bracket scale in Sec. 85, and BP 22.
- **Par. 2(c):** "the maximum period of the penalty".
- **Fines, accessory penalties, and the Indeterminate Sentence Law.**
