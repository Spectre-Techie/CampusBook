-- =========================================================
-- Migration 003: Fix Postgres 42P17 Infinite Recursion on profiles RLS
-- =========================================================
-- Root cause:
-- Querying `public.profiles` directly inside an RLS policy ON `public.profiles`
-- causes PostgreSQL to recursively re-evaluate `profiles` RLS policies, failing
-- every `profiles` lookup (and any cross-table policy that reads `profiles`)
-- with SQLSTATE 42P17:
--   "infinite recursion detected in policy for relation \"profiles\""
--
-- Fix:
-- Use a zero-argument, STABLE, SECURITY DEFINER helper with a locked
-- `search_path` that reads ONLY the calling user's own `role` (`id = auth.uid()`).

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated, anon;

drop policy if exists "profiles: users can read their own profile" on public.profiles;
create policy "profiles: users can read their own profile"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );

drop policy if exists "profiles: only super_admin can update role or club assignment" on public.profiles;
create policy "profiles: only super_admin can update role or club assignment"
  on public.profiles for update
  using (
    public.current_user_role() = 'super_admin'
  )
  with check (
    public.current_user_role() = 'super_admin'
  );
