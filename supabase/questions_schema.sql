-- MsuKocPlus & KPSS Plus Soru Bankası Tablosu
-- Supabase Dashboard > SQL Editor kısmında çalıştırın.

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('msu', 'kpss-ortaogretim')),
  category text not null check (category in ('Deneme', 'Türkçe', 'Matematik', 'Sosyal', 'Fen')),
  topic_id text,
  test_number integer not null,
  subject text not null,
  topic text not null,
  difficulty text not null default 'Orta',
  stem text not null unique,
  figure_svg text,
  options jsonb not null,
  correct_index integer not null check (correct_index >= 0 and correct_index <= 4),
  explanation text not null,
  created_at timestamptz not null default now()
);

alter table public.questions
  add column if not exists figure_svg text;

create index if not exists idx_questions_lookup
  on public.questions (track, category, topic_id, test_number);

alter table public.questions enable row level security;

drop policy if exists "Anyone can read questions" on public.questions;
drop policy if exists "Authenticated users can read questions" on public.questions;
create policy "Authenticated users can read questions"
  on public.questions
  for select
  to authenticated
  using (auth.uid() is not null);

revoke all on public.questions from anon;
grant select on public.questions to authenticated;
grant all on public.questions to service_role;
