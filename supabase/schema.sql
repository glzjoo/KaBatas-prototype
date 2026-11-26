-- KaBatas database schema. Run in the Supabase SQL Editor. Safe to re-run.
--
-- Embedding model: gemini-embedding-001, outputDimensionality 768 (see scripts/load-legal-text.mts).
-- Stored rows use taskType RETRIEVAL_DOCUMENT. Every search must embed its query with the same
-- model and 768 dimensions (taskType RETRIEVAL_QUERY), or the vectors cannot be compared.
-- Changing the model means re-running the loader for every file in legal-text/.
--
-- Access: row level security is on with no policies, and anon/authenticated have no grants, so
-- nothing here is reachable from the browser. Only server code using the service-role key can
-- read or write. Penalty values never come from this database; they live in offenses.ts.

create extension if not exists vector;

-- Statute text for explanations, loaded by scripts/load-legal-text.mts.
create table if not exists public.legal_chunks (
  id          bigint generated always as identity primary key,
  source_id   text not null,          -- matches a source in offenses.ts, e.g. 'rpc'
  article     text not null,          -- e.g. '309'
  paragraph   text,                   -- e.g. '4', or null
  language    text not null default 'en' check (language in ('en','fil','hil')),
  content     text not null,
  source_url  text not null,
  embedding   vector(768),
  created_at  timestamptz not null default now()
);

create index if not exists legal_chunks_embedding_idx
  on public.legal_chunks using hnsw (embedding vector_cosine_ops);

create or replace function public.match_legal_chunks(
  query_embedding vector(768),
  match_count int default 5,
  filter_article text default null
)
returns table (id bigint, article text, paragraph text, content text, source_url text, similarity float)
language sql stable
as $$
  select id, article, paragraph, content, source_url,
         1 - (embedding <=> query_embedding) as similarity
  from public.legal_chunks
  where filter_article is null or article = filter_article
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- Notes the lawyer saves from /review (app/api/review/route.ts).
create table if not exists public.review_notes (
  id          bigserial primary key,
  offense_id  text not null,
  reviewer    text not null,
  verdict     text not null check (verdict in ('correct','needs_change')),
  note        text,
  created_at  timestamptz not null default now()
);

-- Lock down: RLS on, no policies, no browser roles.
alter table public.legal_chunks enable row level security;
alter table public.review_notes enable row level security;

revoke all on public.legal_chunks, public.review_notes from anon, authenticated;

revoke execute on function public.match_legal_chunks(vector, int, text) from public, anon, authenticated;
grant execute on function public.match_legal_chunks(vector, int, text) to service_role;

-- The loader deletes and re-inserts a whole source+language, so it needs delete.
grant select, insert, update, delete on public.legal_chunks to service_role;
grant select, insert on public.review_notes to service_role;
grant usage, select on sequence public.review_notes_id_seq to service_role;

-- Checks (run after the above):
--   select relname, relrowsecurity from pg_class
--     where relname in ('legal_chunks','review_notes');                      -- both true
--   select * from pg_policies where tablename in ('legal_chunks','review_notes'); -- no rows
--   select has_function_privilege('public',
--     'public.match_legal_chunks(vector, int, text)', 'execute');            -- false
