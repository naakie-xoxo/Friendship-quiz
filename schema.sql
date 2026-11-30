-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  player_name text not null,
  score integer not null check (score between 1 and 20),
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

-- Players can submit attempts without creating an account.
create policy "Anyone can submit a quiz attempt"
on public.quiz_attempts for insert
to anon, authenticated
with check (
  char_length(player_name) between 1 and 40
  and score between 1 and 20
);

-- Only signed-in users can read the scorebook.
-- Create only Naakie's admin account in Supabase Authentication.
create policy "Signed-in admin can read attempts"
on public.quiz_attempts for select
to authenticated
using (auth.uid() is not null);

create index if not exists quiz_attempts_created_at_idx
on public.quiz_attempts (created_at desc);

-- Do not enable public SELECT, UPDATE, or DELETE policies.
