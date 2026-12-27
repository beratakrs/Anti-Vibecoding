-- =============================================================================
-- Anti-Vibecoding Arena — Phase 4 Safe Public Leaderboard RPC
-- Keeps strict RLS on profiles & case_attempts, NEVER exposes user emails!
-- =============================================================================

create or replace function public.get_public_leaderboard(limit_count integer default 20)
returns table (
  display_name text,
  total_xp integer,
  solved_count bigint,
  flawless_count bigint
)
language sql
security definer
set search_path = public
as $$
  select
    coalesce(nullif(p.display_name, ''), 'Anonim Mimar') as display_name,
    p.total_xp,
    count(distinct ca.case_slug) as solved_count,
    count(distinct case when ca.flawless then ca.case_slug end) as flawless_count
  from public.profiles p
  left join public.case_attempts ca on ca.user_id = p.id
  group by p.id, p.display_name, p.total_xp
  order by p.total_xp desc, solved_count desc
  limit least(greatest(limit_count, 1), 50);
$$;

grant execute on function public.get_public_leaderboard(integer) to anon, authenticated;
