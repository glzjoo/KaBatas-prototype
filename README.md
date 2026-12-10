# KaBatas

**A plain-language guide to Philippine property offenses and their penalties, in Filipino, English and Hiligaynon.**

- **Hackathon:** Code 99: CSS Hackathon 2027
- **Track:** Track 1, AI & Automation
- **Live site:** https://kabatas.vercel.app (no login needed)
- **Team:** C:Source

> **Legal information, not legal advice. The court decides.**

## Background

People often try to understand the possible legal consequences of something that happened by searching the internet,
reading social media, or asking a general-purpose AI chatbot. Those sources can be incomplete, outdated or
inconsistent, and a chatbot can sound convincing while being wrong, especially about penalties.

- **Complex legal language.** Philippine laws use formal terms that are hard for ordinary people to follow.
- **Context matters.** A penalty can depend on the value of the property, the circumstances, and other legal facts.
- **Language barriers.** Most legal references are written in formal English or Filipino, which can be hard to reach for
  Hiligaynon-speaking communities.
- **No clear starting point.** People often do not know which provision applies or where to ask for help.

KaBatas turns this into a guided, controlled process instead of letting an AI model reach a legal conclusion by itself:

1. The person describes the situation in everyday words.
2. AI identifies a possible covered offense, and only that.
3. The app asks fixed follow-up questions for that offense.
4. A rules engine applies tested legal rules to the answers.
5. The app shows the result, the citation, what is still uncertain, and next steps.

### Who it is for

| Who | What they need | What KaBatas gives them |
|---|---|---|
| A person seeking an initial explanation | To understand what the law may say without reading a long statute alone | Ask in everyday words, answer a few relevant questions, see a range and the citation |
| A barangay official or legal aid volunteer | A consistent, plain-language explanation, and a way to point someone to suitable help | The source article, the explanation, what is covered and what is not, and referral options |
| A student or community learner | To understand common legal ideas in a familiar language | Explanations in English, Filipino and Hiligaynon, with source references |

## Features

- **Describe it in your own words.** Write what happened in Filipino, English or Hiligaynon. You do not need to know the name of
  the offense.
- **Guided questions.** Each question asks one fact, such as whether you gave permission, how the property was taken,
  who took it, or how much it was worth. "Why are we asking this?" explains what each one is for.
- **"Hindi sigurado" is allowed.** An unsure answer is never treated as a fact. The result lists what is still
  missing and says it is conditional.
- **Results that say what may apply.** Headlines read "Maaaring …", not a verdict. Each result shows the provision, why
  it came up from your answers, the conditions behind it, and next steps for your role (the person harmed, the person accused, or someone just asking).
- **Penalty ranges from fixed tables.** For theft and estafa, the range comes only from bracket tables in the code,
  never from a model.
- **Official text of the law.** Results link to the statute and, when it is stored, show the text itself.
- **Three languages.** Filipino, English and Hiligaynon (the Hiligaynon text is a draft and needs a fluent speaker to
  check it).
- **Light and dark themes.** Light by default; a switch in the sidebar saves your choice on this device.
- **Laws page and guide.** `/batas` lists the covered offenses and their sources; `/gabay` explains how to read a result
  and where to get free legal help, including the IBP's legal aid program and PAO.
- **A page for a lawyer.** `/review` is passphrase-protected. A lawyer reads the rules and the items still to confirm,
  and records a verdict, "correct" or "needs change", with a note.
- **Private by design.** Your story stays in your browser's session storage. It is never put in a URL or a log, and is
  sent only to the classifier when a Gemini key is set.

## Scope and limits

| Offense | What KaBatas does |
|---|---|
| Theft (Art. 308) | Asks the facts and computes the penalty range from the Art. 309 amount brackets. |
| Estafa (Art. 315) | Asks the facts and computes the range from the Art. 315 brackets. An unpaid loan alone points to a civil matter, not estafa. |
| Robbery (Arts. 293–302) | Asks the facts, says robbery **may** apply, shows the article and refers the person to PAO or a lawyer. **No penalty yet.** |

What KaBatas will not do:

- It does not compute the Art. 310 increase (qualified theft), amounts above the top brackets, or Art. 309 pars. 7–8.
- It does not compute any robbery penalty. Most robbery penalties step up or down by degree, which needs a lawyer's
  approval of the method first.
- It does not give a verdict, name a crime as fact, or replace a lawyer. A result is a possible classification.
- It covers only the offenses above. Anything else gets no result, and the app says so.
- A snatching where no one was hurt or threatened is treated as theft for now. Whether it can be robbery is one of the
  items waiting for a lawyer.

Where a rule is an interpretation that a lawyer has not confirmed, the result lists it as awaiting review, and the same
item is written down in `docs/legal-review/`.

## Legal review status

| Offense | Status |
|---|---|
| Theft | A lawyer reviewed and approved the rules at a meeting on 5 December 2026. The approval covers the changes made after it: the trust question for qualified theft, the found-property rule, and the amount labels with centavos. |
| Estafa | Reviewed and approved by the same lawyer at the same meeting. |
| Robbery | **Not reviewed.** It was added after the meeting and sent for a first review on 10 December. That is why it gives facts and a referral only, and computes no penalty. |

- The meeting was with a practicing lawyer, who is not named here.
- Two decisions on the arresto mayor durations, A and B in `docs/legal-review/penalty-durations.md`, are still waiting
  for the lawyer.
- For now the app keeps the cautious labels on every result: it marks each one as provisional and lists each
  interpretation as awaiting review. The labels will change per offense once robbery has been reviewed.
- When the lawyer answers, we record it in `docs/legal-review/` with its date and update this section.

## Architecture

![KaBatas system architecture: browser, server on Vercel, Gemini as the only external service, and Supabase](docs/architecture.png)

*Figure 1. The story leaves the browser only on the red path, to the classifier. Everything else receives answers only.*

1. **Describe.** The story is saved in `sessionStorage` only.
2. **Classify.** `POST /api/classify` asks Gemini which of the covered offenses the story is about. If there is no key,
   or the call fails or times out, a keyword matcher answers instead. The model never produces a penalty or a provision.
3. **Ask.** The questions for that offense are shown, only the ones that still matter given earlier answers.
4. **Assess.** `assess()` in `engine.ts` is plain, deterministic code. The same answers always give the same result.
   Penalty ranges come only from `theftBrackets` and `estafaBrackets` in `offenses.ts`.
5. **Result.** The result shows the provision, the conditions and what is missing, and next steps. The law panel calls
   `GET /api/law`, which reads the stored statute text from Supabase. It is optional: without Supabase the panel shows
   only the source link.
6. **Review.** `/review` shows the lawyer the tables and the open items, and saves the verdict and note to Supabase.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, framer-motion, `marked`
- Google Gemini (`gemini-3.5-flash-lite`) for classification, optional
- Supabase (Postgres with pgvector), optional, for stored statute text and reviewer notes
- Vitest for tests, ESLint for linting
- Hosted on Vercel

## Project structure

```
app/
  _lib/assessment/   types.ts, offenses.ts (questions, bracket tables, sources), engine.ts (assess()),
                     classify.ts (keywords, Gemini), next-steps.ts, storage.ts, params.ts, tests/
  _lib/i18n/         interface text in fil, en, hil
  _lib/law-text.ts   which articles have stored official text
  page.tsx           landing page
  assessment/        the questions
  results/           the result
  batas/             laws page
  gabay/             guide
  settings/          language setting
  review/            lawyer's review page
  api/classify/      POST: classify the story (Gemini, keyword fallback)
  api/law/           GET: stored text of one article
  api/review/        POST: save a reviewer's verdict
  components/        shared components (e.g. the full text of a law)
  shell.tsx, ui.tsx  shared frame and building blocks
docs/architecture.png  the diagram above
docs/legal-review/   one file per offense: what a lawyer must confirm
legal-text/          statute text with its source, loaded into Supabase
scripts/             load-legal-text.mts, the loader
supabase/schema.sql  tables and functions
.env.local.example   every environment variable, names only
```

## Setup and run

The app runs with **no keys at all**. Without them, keywords classify the story and the law panel shows only the source
link. Everything else works.

1. Install **Node.js 22 or newer** (the loader uses `--env-file-if-exists`) and npm.
2. Clone the repository and go into it:
   ```bash
   git clone https://github.com/glzjoo/KaBatas-prototype.git
   cd KaBatas-prototype
   ```
3. Install the packages:
   ```bash
   npm install
   ```
4. Copy the example settings. Every key is optional:
   ```bash
   cp .env.local.example .env.local
   ```
   | Variable | What it does |
   |---|---|
   | `GEMINI_API_KEY` | Lets Gemini classify the story. Without it, keywords are used. Also needed by the loader. |
   | `GEMINI_MODEL` | Optional. Defaults to `gemini-3.5-flash-lite`. |
   | `REVIEW_PASSPHRASE` | Unlocks `/review`. At least 12 characters; the page stays hidden until it is set. |
   | `SUPABASE_URL` | Your Supabase project URL. Server-side only. |
   | `SUPABASE_SERVICE_ROLE_KEY` | Server-side key for stored statute text and reviewer notes. Never expose it to the browser. |

   Never commit `.env.local`, and never give these variables a `NEXT_PUBLIC_` prefix.
5. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

**Optional: stored statute text (Supabase).**

1. In the Supabase SQL Editor, run `supabase/schema.sql`.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` in `.env.local`.
3. Load the text in `legal-text/`. The dry run only validates:
   ```bash
   npm run load:legal -- --dry-run
   npm run load:legal
   ```

Penalty values never come from the database. They come only from the bracket tables in `app/_lib/assessment/offenses.ts`.

## Testing

```bash
npm test          # Vitest
npm run lint
npm run build
```

Results on 10 December 2026, with robbery included: **301 tests pass** in 17 files, and 39 are skipped (the live
Gemini tests, see below). Lint and build pass. Besides the unit tests, one test walks **every reachable answer set**
for each offense: 88,128 for theft, 60 for estafa and 1,634 for robbery, 89,822 in all. For each one it checks that the result has text in all three languages, that a
penalty appears only where the rules say so, that every penalty and table comes from the bracket tables, and that
robbery never shows a penalty.

The test files keep **their own typed copy** of the expected bracket values, written separately from the code. If the
table in `offenses.ts` were changed by mistake, the test would fail instead of passing against itself. A bracket change
therefore always needs a matching change to that copy.

The live Gemini tests call the real API and run only on request:

```bash
GEMINI_LIVE=1 npx vitest run classify.live   # reads GEMINI_API_KEY from your environment
```

## How to try it

Open https://kabatas.vercel.app, or http://localhost:3000 if you run it yourself. Type a story into the box on the home
page, or tap one of the example cards. The stories below are made up. They reach the same offense with Gemini or with
keywords only, so they also work with no keys.

1. **A phone taken with no force (theft).** *"On the jeepney, the person beside me took the phone from my pocket
   without asking."* Answer: the phone is yours; you did not agree; "Taken secretly or while I was away"; "Money or
   ordinary things"; you don't know the person; not during a disaster; then pick its value. Expect **"Maaaring pagnanakaw"**, citing
   Art. 308 and the Art. 309 paragraph for that value, with the penalty range from the Art. 309 table and next steps
   (blotter, proof of value, witnesses, PAO and IBP).
2. **Money lent and not paid back (the loan questions).** *"I lent my friend money last month. They promised to pay it
   back but haven't."* Choose "A loan", say whether you have asked them to pay, and whether you live in
   the same city or municipality. Expect **"Maaaring sibil na
   usapin lang"**: a loan with no deceit is usually a civil matter, not estafa, and no one is imprisoned for debt (1987
   Constitution, Art. III, Sec. 20). There is **no penalty**; the next steps are a written demand and small claims.
3. **A bag taken with a threat (robbery).** *"A man on the street pointed a knife at me and made me hand over my bag."*
   Answer: no one died, was seriously hurt or was abused; the bag is yours; you did not agree; "Violence or threats against a person";
   no one was hit; yes, you were threatened; yes, a weapon was shown; the threat came during the taking. Expect
   **"Maaaring Robbery"**, citing Art. 293 and Art. 294, **no penalty**, and a referral to PAO or a lawyer.

If you answer "Hindi sigurado" to anything, the result lists it as missing and says it is conditional.

## Legal sources

Statutes and decisions the app cites, as linked on each result and on the laws page:

- Revised Penal Code (Act No. 3815): Arts. 293, 294, 299, 302, 308, 309, 310, 315 and 332
- Republic Act No. 10951 (2017), which re-enacts Arts. 309 and 315 and amends Arts. 299 and 302
- Republic Act No. 7659 (1993), Sec. 9, which restates Art. 294 in full
- Republic Act No. 9346 (2006), which prohibits the death penalty
- Batas Pambansa Blg. 71 (1980), Art. 310
- Republic Act No. 10883 (carnapping) and Presidential Decree No. 533 (cattle rustling)
- Local Government Code (RA 7160), Sec. 408, for barangay conciliation
- 1987 Constitution, Art. III, Sec. 20
- Supreme Court decisions, for example *Valenzuela v. People*, *People v. Mejares*, *Viray v. People* and
  *Balicbalic v. People*

Texts come from Lawphil, the Official Gazette, the Senate's Legislative Digital Resources and the Supreme Court
E-Library. Each file in `legal-text/` records its source URL. Nothing in the app
is generated from memory: a legal value enters the code only from statute text a person pasted with its source.

## AI disclosure

- **Gemini (`gemini-3.5-flash-lite`) only picks which questions to ask.** It reads the story and answers with one
  label: theft, estafa, robbery or none. If it fails, or no key is set, keywords take over. **No AI writes a penalty, a
  provision, an article number or a peso amount.** Those come from the rules and tables in the code.
- **The offline loader uses Gemini embeddings on statute text only**, never on a user's story.
- **Claude Code helped write code and tests.** The team reviewed, tested and can explain all of it.
- **Poster.** AI tools gave technical guidance and concept references. The team built the scene, lighting, materials
  and camera in Blender.

## Credits and licences

### App

| What | Used for | Licence |
|---|---|---|
| Next.js, React, React DOM | App framework | MIT |
| Tailwind CSS, @tailwindcss/turbopack | Styling | MIT |
| framer-motion | Animation | MIT |
| lucide-react | Icons | ISC |
| marked | Rendering the review notes | MIT |
| @supabase/supabase-js | Database access | MIT |
| TypeScript | Language | Apache-2.0 |
| Vitest, ESLint, eslint-config-next | Tests and linting | MIT |
| Inter and Manrope (Google Fonts) | Typefaces | SIL Open Font License 1.1 |
| Google Gemini API | Classifying the story; embeddings for the offline loader | Used under Google's API terms |
| Lawphil, Official Gazette, Senate Legislative Digital Resources, Supreme Court E-Library | Statute and case text | Public legal texts; each result links its source |
| [Courtroom photo](https://stock.adobe.com/images/id/567817739) (`public/courtroom.jpg`) | Home page background | Adobe Stock free asset, image 567817739. Cropped and resized. Not covered by the MIT licence. |

### Promotional poster

The team built the poster in Blender: the scene layout, environment, lighting, material changes, camera and
post-processing are our own. It uses these third-party models, textures and HDRI. Checked against each listing on
10 December 2026.

| Asset | Creator | Licence | Use and changes |
|---|---|---|---|
| [Desk lamp](https://skfb.ly/6R9yQ) | KaramellGlass | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Bulb emission and lighting |
| [MacBook Pro PROLED XDR](https://sketchfab.com/3d-models/macbook-pro-proled-xdr-3e67c4dc4c124d94a33489f844584d08) | Ranguel | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Screen replaced with the KaBatas interface |
| [Lady Justice](https://sketchfab.com/3d-models/lady-justice-67b91f4d07ee423b9c5c53a08d8aa454) | Kenny Maguire | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Statue and shadow projection |
| [Mahogany Table](https://skfb.ly/6xPWF) | myndman | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Roughness and reflections adjusted |
| [Oak tree](https://skfb.ly/ouY8w) | evolveduk | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Foliage shadow projection |
| [Book](https://sketchfab.com/3d-models/book-28e028e981604aacb25766852aa279ed) | James.Moore | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Custom legal book spine textures |
| [Book Stack](https://sketchfab.com/3d-models/book-stack-90944ea5739248f6b707d6c2b0955c3b) | Paubr | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Scene arrangement |
| [Pen](https://sketchfab.com/3d-models/pen-16b1e400f50e4f56a605f8f02468881f) | cebraVFX | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Foreground prop |
| [Dark Wood Book Shelf](https://sketchfab.com/3d-models/dark-wood-book-shelf-2acda3ed2f9046129897f0f1e36092bd) | G1NGERBOY | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Added shelf lighting |
| [Jail](https://sketchfab.com/3d-models/jail-666081f67044480698baecd568c512f8) | UsefulStuff | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Repurposed as window bars |
| [Night Sky HDRI 001](https://ambientcg.com/view?id=NightSkyHDRI001) | ambientCG | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Exterior sky |
| [Hangar Concrete Floor](https://polyhaven.com/a/hangar_concrete_floor) | Dimitrios Savva, Poly Haven | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Wall and floor texture |

CC0 assets need no credit; we list them anyway.

## Development story

We started on 22 November 2026 with one rule: a penalty must always be traceable to a statute table, and never come
from a model. The first week built the rules engine for theft and estafa, the question flow, the Gemini classifier with
a keyword fallback, and the tests that guard them: a typed copy of the statute values, and a walk over every reachable
set of answers. We added the stored statute text and the lawyer's review page in the same stretch, so the rules could
be checked by someone who is not us.

From 1 to 3 December we redesigned the interface for plain reading, put the answer first, and translated the questions
into English and Hiligaynon.

Feedback on the first version changed the direction in the last week. We narrowed the scope to crimes against
property. We changed headlines from statements of fact to "Maaaring …", added a trust question for qualified theft,
softened the loan result because an unpaid loan is usually a civil matter, and added robbery as a facts-and-referral
flow that says it may apply and refers the person to a lawyer, with no penalty yet. Every penalty we could not check
stays uncomputed, with a note saying so.

## Team

**C:Source**

- Gly: project manager, full-stack
- Hanna: full-stack
- Viny: design
- Chloe: pitch and content

## Licence

KaBatas's own code and documentation are under the [MIT License](LICENSE). Statute and case texts come from the
public sources under Legal sources. Libraries, fonts, the courtroom photo and the poster assets keep their own
licences, listed under Credits and licences.
