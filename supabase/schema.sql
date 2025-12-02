-- Leads table
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  user_data jsonb,
  bio_analysis text,
  created_at timestamptz not null default now()
);

-- Results table
create table if not exists public.results (
  id text primary key,
  email text,
  user_data jsonb not null,
  bio_analysis text,
  bio_age_decay integer not null,
  bio_age_optimized integer not null,
  image_decay text,
  image_optimized text,
  share_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- Index for today stats
create index if not exists idx_leads_created_at on public.leads (created_at);
create index if not exists idx_results_created_at on public.results (created_at);
