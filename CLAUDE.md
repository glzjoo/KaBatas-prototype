@AGENTS.md

# KaBatas

Plain-language guide to Philippine offenses and penalties, in Filipino, English and
Hiligaynon. A person describes what happened, answers guided questions, and gets the
statutory penalty range, the provision it comes from, and next steps.

Code 99: CSS Hackathon 2027, Track 1 (AI & Automation). Demo Day: Dec 12, 2026.

## Rules that are never broken

- Penalty ranges come ONLY from the bracket tables in `app/_lib/assessment/offenses.ts`
  (`theftBrackets`, `estafaBrackets`); robbery has none. No model, prompt or generated text ever produces a
  penalty name, duration, peso threshold, article or paragraph number.
- Never invent, guess or recall a legal value from training data or a web search. New
  values come only from statute text a human pastes into the conversation, with its
  source. If a value is missing, leave the case `unsupported` or `pending-data` and say so.
  Do not estimate.
- Every bracket change needs a matching change to the independent `expected` copy in the
  offense's test file. Never edit both from the same source in one step without saying so.
- "Hindi sigurado" / "Hindi ko alam" answers never stand in for a fact. They go in
  `uncertainty.missing` and make the result conditional.
- Interpretations a lawyer has not confirmed go in `uncertainty.review` and are listed in
  `docs/legal-review/<offense>.md`.
- The free-text scenario stays in sessionStorage only (`storage.ts`). Never put it in the
  URL, a log, analytics, or a request to any server except the classifier call, if one exists.
- Every result screen says this is legal information, not legal advice, and that the
  court decides.
- No secrets in `NEXT_PUBLIC_` variables. Treat the repo as public, even while it is private.

## Layout

- `app/_lib/assessment/types.ts` — `Offense`, `Question`, `Bracket`, `Result`, `Uncertainty`
- `app/_lib/assessment/offenses.ts` — questions, bracket tables, sources, case citations, glossary
- `app/_lib/assessment/engine.ts` — `assess()`; one `assessX()` per offense; deterministic; duration formatting
- `app/_lib/assessment/classify.ts` — free text to `OffenseId`: keyword matcher, Gemini call, Gemini adapter
- `app/_lib/assessment/tests/` — Vitest; one file per offense, plus classifier and invariant checks
- `app/_lib/assessment/storage.ts`, `params.ts` — sessionStorage and URL state
- `app/page.tsx` — landing page (story box, example cards, starting an assessment)
- `app/shell.tsx` — the frame around every page: sidebar, Gabay panel, drawer, header, nav
- `app/ui.tsx` — shared by every page: site settings, guide links, button styles, icons
- `app/assessment/`, `app/results/` — `page.tsx` (server) + one client view file each
- `app/batas/` — laws page
- `app/review/`, `app/api/review/` — the lawyer's review page (`/review?k=…`) and the route that saves notes to Supabase
- `app/api/classify/` — POST route that classifies the story (Gemini, keyword fallback)
- `.env.local.example` — every environment variable, names only; copy it to `.env.local`
- `docs/legal-review/` — one file per offense listing what the lawyer must confirm

## Conventions

- All three languages (`fil`, `en`, `hil`) are filled for every `LocalizedText`.
- User-facing copy is Filipino first; labels and help text are Filipino.
- Each `Result` has a stable `ruleId` (`theft.art309.p4`), used by tests.
- Sources and cases are defined once in `offenses.ts` and referenced, never inlined.
- Read `node_modules/next/dist/docs/` before using a Next.js API (see AGENTS.md).

## Before every commit

- Run the test script in `package.json` and make sure it passes.
- Run the linter and the build.

## Scope

Offenses: theft, estafa, robbery. Robbery (Arts. 293–302, from Chloe's pack) is facts and referral
only, decided Dec 7: it computes no penalty, holds no bracket table or peso threshold, and every
robbery result is `unsupported`. Article and paragraph numbers for robbery come only from the pack.
Do not add an offense without its statute text and a legal-review file. Do not compute the Art. 310
increase, the amounts above the top brackets, Art. 309 pars. 7–8, or any robbery penalty until
counsel approves the method.

## Team

Gly (PM, full-stack), Hanna (full-stack), Viny (design), Chloe (pitch and content).
Branch per person (`gly/<thing>`, `hanna/<thing>`). Never commit to `main` directly.

## Git & Workflow Rules
- NEVER execute `git commit` or `git push` unless explicitly instructed to do so in the current turn. Always leave changes uncommitted for user review.
- NEVER include `Co-Authored-By` trailers, AI attribution, or Claude sign-offs in git commits or commit messages. The README's AI disclosure section is the one place that names the AI tools used.