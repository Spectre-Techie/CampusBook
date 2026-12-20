-- =========================================================
-- Migration 004: Use public.current_user_role() Consistently Across RLS Policies
-- =========================================================
-- Replaces inline `(select role from profiles where id = auth.uid())`
-- subqueries across clubs, rooms, blackout_windows, bookings, and audit_log
-- with `public.current_user_role()` (introduced in migration-003).
-- Policy names and authorization logic are unchanged.

-- ---------------- clubs ----------------
drop policy if exists "clubs: only super_admin can update club status" on clubs;
create policy "clubs: only super_admin can update club status"
  on clubs for update
  using (
    public.current_user_role() = 'super_admin'
  );

-- ---------------- rooms ----------------
drop policy if exists "rooms: only super_admin can write" on rooms;
create policy "rooms: only super_admin can write"
  on rooms for insert
  with check (public.current_user_role() = 'super_admin');

drop policy if exists "rooms: only super_admin can update" on rooms;
create policy "rooms: only super_admin can update"
  on rooms for update
  using (public.current_user_role() = 'super_admin');

-- ---------------- blackout_windows ----------------
drop policy if exists "blackout_windows: only super_admin can write" on blackout_windows;
create policy "blackout_windows: only super_admin can write"
  on blackout_windows for insert
  with check (public.current_user_role() = 'super_admin');

-- ---------------- bookings ----------------
drop policy if exists "bookings: club leads view own club, admins view all" on bookings;
create policy "bookings: club leads view own club, admins view all"
  on bookings for select
  using (
    club_id = (select club_id from profiles where id = auth.uid())
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );

drop policy if exists "bookings: admins decide (approve/reject)" on bookings;
create policy "bookings: admins decide (approve/reject)"
  on bookings for update
  using (
    public.current_user_role() in ('facility_admin', 'super_admin')
  );

-- ---------------- audit_log ----------------
drop policy if exists "audit_log: club members view own club's log, admins view all" on audit_log;
create policy "audit_log: club members view own club's log, admins view all"
  on audit_log for select
  using (
    booking_id in (
      select id from bookings
      where club_id = (select club_id from profiles where id = auth.uid())
    )
    or public.current_user_role() in ('facility_admin', 'super_admin')
  );
