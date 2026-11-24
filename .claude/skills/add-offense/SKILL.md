---
name: "add-offense"
description: Add a new offense or city ordinance to the KaBatas assessment engine (offenses.ts, engine.ts, tests, legal-review doc). Use when the user wants to add an offense, an ordinance, or a penalty table.
argument-hint: <offense name>
---

Add one offense to `app/_lib/assessment/`, following the pattern theft already uses.

## Before writing any code

Ask the user to paste, with the source URL for each:

1. The article or ordinance section that defines the offense.
2. The penalty provision as currently in force (for Revised Penal Code property offenses,
   the RA 10951 section that amends it).

Do not continue without both. Never fill a peso threshold, penalty name, duration, article
or paragraph number from memory, training data, a web search, or another offense. If part
is missing, build the questions and return `status: "pending-data"` with no numbers, like
`assessNoise` does.

## Steps

1. `types.ts`: add the id to `OffenseId`.
2. `offenses.ts`:
   - Add any new statute or case to `sources` or `cases`, once.
   - Add an `xBrackets: Bracket[]` table from the pasted text, lowest value first. Durations
     use Art. 27 for the penalty and Art. 76 for its periods.
   - Add the `Offense` with `name`, `definition` and every question in `fil`, `en` and
     `hil`. One fact per question. Every question with a factual answer gets a
     "Hindi sigurado" choice.
   - Register it in `offenses`.
3. `engine.ts`: add `assessX(a)` and wire it into `assess()`. Order the checks the way
   `assessTheft` does: facts that make it a different offense, exemptions, aggravating or
   qualifying circumstances, then the bracket.
4. `classify.ts`: add keywords in Filipino, English and Hiligaynon.
5. `tests/x.test.ts`: copy the structure of `tests/theft.test.ts`. The bracket test uses an
   independent `expected` array typed from the statute, not copied from `xBrackets`.
   Cover every redirect, every "unsure" path, and determinism.
6. `docs/legal-review/x.md`: same sections as `theft.md`: sources used, values to confirm,
   interpretations that need review, what is not computed.

## After

1. Run the tests, the linter and the build.
2. Report each number with the provision it came from, so the reviewer can check it.
