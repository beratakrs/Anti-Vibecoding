-- =============================================================================
-- Anti-Vibecoding — Phase 10: Unified Progress Layer
-- 1. lesson_completions table (strict RLS, unique per user+lesson)
-- 2. Leaderboard RPC upgraded to expose lessons_count (still never exposes emails)
--
-- profiles.total_xp now stores the UNIFIED total (case XP + lesson XP),
-- computed deterministically on the client from both tables.
-- =============================================================================

-- 1. Lesson completions -------------------------------------------------------
create table if not exists public.lesson_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_slug text not null,
  xp_earned integer not null default 0 check (xp_earned >= 0),
  completed_at timestamptz not null default now(),
  constraint lesson_completions_user_lesson_unique unique (user_id, lesson_slug)
);

-- The unique constraint above already creates a (user_id, lesson_slug) B-Tree
-- index, which also serves "WHERE user_id = ?" lookups (leftmost prefix).

alter table public.lesson_completions enable row level security;

drop policy if exists "Users can view own lesson completions" on public.lesson_completions;
create policy "Users can view own lesson completions"
  on public.lesson_completions
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own lesson completions" on public.lesson_completions;
create policy "Users can insert own lesson completions"
  on public.lesson_completions
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own lesson completions" on public.lesson_completions;
create policy "Users can delete own lesson completions"
  on public.lesson_completions
  for delete
  using (auth.uid() = user_id);

-- 2. Leaderboard RPC v2 -------------------------------------------------------
-- Return type changes, so the old function must be dropped first.
drop function if exists public.get_public_leaderboard(integer);

create or replace function public.get_public_leaderboard(limit_count integer default 20)
returns table (
  display_name text,
  total_xp integer,
  solved_count bigint,
  flawless_count bigint,
  lessons_count bigint
)
language sql
security definer
set search_path = public
as $$
  select
    coalesce(nullif(p.display_name, ''), 'Anonim Mimar') as display_name,
    p.total_xp,
    coalesce(ca.solved_count, 0)   as solved_count,
    coalesce(ca.flawless_count, 0) as flawless_count,
    coalesce(lc.lessons_count, 0)  as lessons_count
  from public.profiles p
  left join lateral (
    select
      count(distinct a.case_slug) as solved_count,
      count(distinct case when a.flawless then a.case_slug end) as flawless_count
    from public.case_attempts a
    where a.user_id = p.id
  ) ca on true
  left join lateral (
    select count(*) as lessons_count
    from public.lesson_completions l
    where l.user_id = p.id
  ) lc on true
  where p.total_xp > 0
  order by p.total_xp desc, solved_count desc
  limit least(greatest(limit_count, 1), 50);
$$;

grant execute on function public.get_public_leaderboard(integer) to anon, authenticated;
