-- =========================================================
-- CampusBook — Core Schema + RLS
-- =========================================================

-- Required for UUID generation and for GIST-based uniqueness
-- checks on uuid/timestamp columns (the exclusion constraint below).
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- ---------------------------------------------------------
-- clubs
-- ---------------------------------------------------------
create table clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'suspended')),
  no_show_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- profiles (extends auth.users)
-- ---------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'club_lead'
    check (role in ('club_lead', 'facility_admin', 'super_admin')),
  club_id uuid references clubs(id),
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
-- Runs as the function owner (bypasses RLS), which is the only
-- sanctioned way a profiles row gets created without a service-role call.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Unnamed User'),
    'club_lead'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------
-- rooms
-- ---------------------------------------------------------
create table rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  capacity integer not null,
  amenities text[] not null default '{}',
  is_active boolean not null default true
);

-- ---------------------------------------------------------
-- blackout_windows
-- ---------------------------------------------------------
create table blackout_windows (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  label text not null,
  period tstzrange not null,
  is_recurring boolean not null default false
);

-- ---------------------------------------------------------
-- bookings — the core table
-- ---------------------------------------------------------
create table bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id),
  club_id uuid not null references clubs(id),
  requested_by uuid not null references profiles(id),
  title text not null,
  purpose text,
  expected_attendance integer,
  period tstzrange not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled', 'no_show')),
  decided_by uuid references profiles(id),
  decision_reason text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,

  -- THE core guarantee: no two APPROVED bookings for the same room
  -- may have overlapping periods. Enforced by Postgres, not app code.
  exclude using gist (
    room_id with =,
    period with &&
  ) where (status = 'approved')
);

-- ---------------------------------------------------------
-- audit_log
-- ---------------------------------------------------------
create table audit_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id),
  actor_id uuid not null references profiles(id),
  action text not null
    check (action in ('created', 'approved', 'rejected', 'cancelled', 'no_show')),
  note text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- Row-Level Security
-- =========================================================

alter table clubs enable row level security;
alter table profiles enable row level security;
alter table rooms enable row level security;
alter table blackout_windows enable row level security;
alter table bookings enable row level security;
alter table audit_log enable row level security;

-- --- helper: fetch the caller's role without triggering 42P17 recursion ---
-- Used across all role-gated RLS policies (`security definer`, zero args,
-- scoped strictly to `auth.uid()`) so PostgreSQL never recursively re-enters
-- `profiles` RLS (`42P17: infinite recursion`).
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

-- ---------------- clubs ----------------
create policy "clubs: any authenticated user can read"
  on clubs for select
  using (auth.role() = 'authenticated');

create policy "clubs: authenticated users can self-register a club"
  on clubs for insert
  with check (status = 'pending');

create policy "clubs: only super_admin can update club status"
  on clubs for update
  using (
    public.current_user_role() = 'super_admin'
  );

-- ---------------- profiles ----------------
create policy "profiles: users can read their own profile"
  on profiles for select
  using (
    id = auth.uid()
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );

create policy "profiles: only super_admin can update role or club assignment"
  on profiles for update
  using (
    public.current_user_role() = 'super_admin'
  )
  with check (
    public.current_user_role() = 'super_admin'
  );

-- Note: no insert policy for profiles — rows are created exclusively by
-- the handle_new_user() trigger (security definer), never directly by users.

-- ---------------- rooms ----------------
create policy "rooms: any authenticated user can read"
  on rooms for select
  using (auth.role() = 'authenticated');

create policy "rooms: only super_admin can write"
  on rooms for insert
  with check (public.current_user_role() = 'super_admin');

create policy "rooms: only super_admin can update"
  on rooms for update
  using (public.current_user_role() = 'super_admin');

-- ---------------- blackout_windows ----------------
create policy "blackout_windows: any authenticated user can read"
  on blackout_windows for select
  using (auth.role() = 'authenticated');

create policy "blackout_windows: only super_admin can write"
  on blackout_windows for insert
  with check (public.current_user_role() = 'super_admin');

-- ---------------- bookings ----------------
create policy "bookings: club leads view own club, admins view all"
  on bookings for select
  using (
    club_id = (select club_id from profiles where id = auth.uid())
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );

create policy "bookings: club leads create for their own active club"
  on bookings for insert
  with check (
    club_id = (select club_id from profiles where id = auth.uid())
    and (select status from clubs where id = club_id) = 'active'
  );

create policy "bookings: admins decide (approve/reject)"
  on bookings for update
  using (
    public.current_user_role() in ('facility_admin', 'super_admin')
  );

create policy "bookings: club leads cancel their own pending/approved booking"
  on bookings for update
  using (
    requested_by = auth.uid()
    and status in ('pending', 'approved')
  );

-- ---------------- audit_log ----------------
create policy "audit_log: club members view own club's log, admins view all"
  on audit_log for select
  using (
    booking_id in (
      select id from bookings
      where club_id = (select club_id from profiles where id = auth.uid())
    )
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );

create policy "audit_log: any authenticated actor can write their own action"
  on audit_log for insert
  with check (actor_id = auth.uid());
