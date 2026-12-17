-- Bndlabs reactions + guestbook wall
-- Run in Supabase SQL editor when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set.

create table if not exists public.reaction_likes (
  target text primary key,
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.reaction_comments (
  id uuid primary key default gen_random_uuid(),
  target text not null,
  name text not null default 'Anonymous',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists reaction_comments_target_idx
  on public.reaction_comments (target, created_at desc);

create table if not exists public.wall_notes (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Anonymous',
  body text not null check (char_length(body) between 1 and 280),
  color text not null default 'lilac',
  x numeric not null default 12,
  y numeric not null default 12,
  w numeric not null default 220,
  liked_count integer not null default 0 check (liked_count >= 0),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists wall_notes_approved_idx
  on public.wall_notes (approved, created_at desc);

alter table public.reaction_likes enable row level security;
alter table public.reaction_comments enable row level security;
alter table public.wall_notes enable row level security;

-- Public read of aggregates + approved notes; inserts allowed for anon.
create policy "likes_read" on public.reaction_likes
  for select to anon, authenticated using (true);

create policy "likes_upsert" on public.reaction_likes
  for insert to anon, authenticated with check (true);

create policy "likes_update" on public.reaction_likes
  for update to anon, authenticated using (true) with check (true);

create policy "comments_read" on public.reaction_comments
  for select to anon, authenticated using (true);

create policy "comments_insert" on public.reaction_comments
  for insert to anon, authenticated
  with check (char_length(body) between 1 and 500);

create policy "wall_read_approved" on public.wall_notes
  for select to anon, authenticated using (approved = true);

create policy "wall_insert" on public.wall_notes
  for insert to anon, authenticated
  with check (char_length(body) between 1 and 280);

grant select, insert, update on public.reaction_likes to anon, authenticated;
grant select, insert on public.reaction_comments to anon, authenticated;
grant select, insert on public.wall_notes to anon, authenticated;
