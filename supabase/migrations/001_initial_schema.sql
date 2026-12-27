-- =============================================================================
-- Anti-Vibecoding Arena — Phase 3 Database Schema (PostgreSQL / Supabase)
-- Follows our own INC-02 (Strict RLS) & INC-05 (Foreign Key Indexing) standards
-- =============================================================================

-- 1. Profiles table (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  total_xp integer not null default 0 check (total_xp >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Case attempts table (every completed run & flawless bonus)
create table if not exists public.case_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_slug text not null,
  xp_earned integer not null default 0 check (xp_earned >= 0),
  flawless boolean not null default false,
  completed_at timestamptz not null default now()
);

-- B-Tree indexes for fast per-user queries (INC-05 standard)
create index if not exists idx_case_attempts_user_id
  on public.case_attempts(user_id);

create index if not exists idx_case_attempts_user_slug
  on public.case_attempts(user_id, case_slug);

-- 3. Strict Row Level Security (INC-02 standard — NEVER use USING (true))
alter table public.profiles enable row level security;
alter table public.case_attempts enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Case attempts policies
drop policy if exists "Users can view own attempts" on public.case_attempts;
create policy "Users can view own attempts"
  on public.case_attempts
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own attempts" on public.case_attempts;
create policy "Users can insert own attempts"
  on public.case_attempts
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own attempts" on public.case_attempts;
create policy "Users can delete own attempts"
  on public.case_attempts
  for delete
  using (auth.uid() = user_id);

-- 4. Automatic profile creation trigger on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
