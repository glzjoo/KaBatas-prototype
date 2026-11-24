# KaBatas

Plain-language guide to Philippine offenses and penalties, in Filipino, English and
Hiligaynon. Describe what happened, answer a few questions, and get the statutory penalty
range, the provision it comes from, and next steps.

Legal information, not legal advice. The court decides.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest
npm run lint
npm run build
```

`.env.local` (never commit it):

- `GEMINI_API_KEY`: optional. Without it, stories are classified by keyword only.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`: server-only, for loading statute text.

## Statute text (Supabase)

1. Run `supabase/migrations/0001_legal_chunks.sql` in the Supabase SQL editor.
2. Fill a file in `legal-text/` with the official text and its source, then set `"pending": false`.
3. `npm run load:legal` (add `-- --dry-run` to only validate).

Penalty values never come from the database: only from the bracket tables in
`app/_lib/assessment/offenses.ts`. See `CLAUDE.md` for project rules and layout.
