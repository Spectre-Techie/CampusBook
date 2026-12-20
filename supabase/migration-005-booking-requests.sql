-- =========================================================
-- migration-005-booking-requests.sql
-- Booking rules: 15-minute buffer stored as a footprint, blackout
-- enforcement, atomic request creation, and tightened RLS so a club
-- can only create PENDING requests for itself and can only cancel.
-- Run after migration-004. Requires btree_gist (schema.sql).
-- =========================================================

-- 1. Footprint columns. footprint = [start, end + 15 minutes).
alter table public.bookings
  add column if not exists blocked_period tstzrange;

alter table public.blackout_windows
  add column if not exists blocked_period tstzrange;

-- 2. Helper functions (defined first; policies below depend on them).
create or replace function public.current_user_club_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select club_id from public.profiles where id = auth.uid();
$$;

revoke all on function public.current_user_club_id() from public;
grant execute on function public.current_user_club_id() to authenticated;

-- 3. Blackout footprint trigger.
create or replace function public.blackout_before_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.blocked_period := tstzrange(
    lower(new.period),
    upper(new.period) + interval '15 minutes',
    '[)'
  );
  return new;
end;
$$;

drop trigger if exists blackout_windows_before_write on public.blackout_windows;
create trigger blackout_windows_before_write
  before insert or update on public.blackout_windows
  for each row execute function public.blackout_before_write();

-- 4. Booking footprint + blackout guard trigger.
create or replace function public.bookings_before_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.blocked_period := tstzrange(
    lower(new.period),
    upper(new.period) + interval '15 minutes',
    '[)'
  );

  if new.status in ('pending', 'approved') and exists (
    select 1
    from public.blackout_windows k
    where k.room_id = new.room_id
      and k.blocked_period && new.blocked_period
  ) then
    raise exception 'Room is blacked out for this time' using errcode = 'BK007';
  end if;

  return new;
end;
$$;

drop trigger if exists bookings_before_write on public.bookings;
create trigger bookings_before_write
  before insert or update on public.bookings
  for each row execute function public.bookings_before_write();

-- 5. Backfill (tables are empty at this stage; safe to re-run).
update public.blackout_windows
set blocked_period = tstzrange(lower(period), upper(period) + interval '15 minutes', '[)')
where blocked_period is null;

update public.bookings
set blocked_period = tstzrange(lower(period), upper(period) + interval '15 minutes', '[)')
where blocked_period is null;

alter table public.blackout_windows alter column blocked_period set not null;
alter table public.bookings alter column blocked_period set not null;

-- 6. Replace the exclusion constraint so it guards the footprint.
alter table public.bookings drop constraint if exists bookings_room_id_period_excl;
alter table public.bookings drop constraint if exists bookings_room_id_blocked_period_excl;

alter table public.bookings
  add constraint bookings_room_id_blocked_period_excl
  exclude using gist (room_id with =, blocked_period with &&)
  where (status = 'approved');

-- 7. Slot check used by request creation (no PII; returns only a boolean-style raise).
create or replace function public.assert_room_slot_free(
  p_room_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz
)
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_footprint tstzrange := tstzrange(p_starts_at, p_ends_at + interval '15 minutes', '[)');
begin
  if exists (
    select 1 from public.bookings b
    where b.room_id = p_room_id
      and b.status = 'approved'
      and b.blocked_period && v_footprint
  ) then
    raise exception 'Slot overlaps an approved booking or its buffer' using errcode = 'BK003';
  end if;

  if exists (
    select 1 from public.blackout_windows k
    where k.room_id = p_room_id
      and k.blocked_period && v_footprint
  ) then
    raise exception 'Room is blacked out for this time' using errcode = 'BK007';
  end if;
end;
$$;

revoke all on function public.assert_room_slot_free(uuid, timestamptz, timestamptz) from public;
grant execute on function public.assert_room_slot_free(uuid, timestamptz, timestamptz) to authenticated;

-- 8. Busy periods for one room and one campus day. Returns times and
--    blackout labels only. Never returns club names or booking titles.
create or replace function public.room_busy_periods(p_room_id uuid, p_day date)
returns table (
  starts_at timestamptz,
  ends_at timestamptz,
  buffer_end timestamptz,
  source text,
  label text
)
language sql
stable
security definer
set search_path = public
as $$
  with day_window as (
    select tstzrange(
      (p_day::timestamp at time zone 'Africa/Lagos'),
      ((p_day + 1)::timestamp at time zone 'Africa/Lagos'),
      '[)'
    ) as r
  )
  select lower(b.period), upper(b.period), upper(b.blocked_period), 'booking'::text, null::text
  from public.bookings b, day_window d
  where b.room_id = p_room_id
    and b.status = 'approved'
    and b.blocked_period && d.r
  union all
  select lower(k.period), upper(k.period), upper(k.blocked_period), 'blackout'::text, k.label
  from public.blackout_windows k, day_window d
  where k.room_id = p_room_id
    and k.blocked_period && d.r
  order by 1;
$$;

revoke all on function public.room_busy_periods(uuid, date) from public;
grant execute on function public.room_busy_periods(uuid, date) to authenticated;

-- 9. Atomic request creation: booking row and audit row in one transaction.
--    SECURITY INVOKER so RLS applies to the caller's own rows.
create or replace function public.create_booking_request(
  p_room_id uuid,
  p_title text,
  p_purpose text,
  p_expected_attendance integer,
  p_starts_at timestamptz,
  p_ends_at timestamptz
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_club_id uuid := public.current_user_club_id();
  v_capacity integer;
  v_booking_id uuid;
  v_duration interval := p_ends_at - p_starts_at;
begin
  if v_club_id is null then
    raise exception 'No student organization is linked to this account' using errcode = 'BK006';
  end if;

  if char_length(trim(p_title)) < 3 then
    raise exception 'Title is too short' using errcode = 'BK008';
  end if;

  if p_starts_at <= now() then
    raise exception 'Start time must be in the future' using errcode = 'BK005';
  end if;

  if v_duration < interval '30 minutes' or v_duration > interval '8 hours' then
    raise exception 'Booking length is out of range' using errcode = 'BK004';
  end if;

  select capacity into v_capacity
  from public.rooms
  where id = p_room_id and is_active;

  if v_capacity is null then
    raise exception 'Venue is not available for booking' using errcode = 'BK001';
  end if;

  if p_expected_attendance < 1 or p_expected_attendance > v_capacity then
    raise exception 'Expected attendance exceeds venue capacity' using errcode = 'BK002';
  end if;

  perform public.assert_room_slot_free(p_room_id, p_starts_at, p_ends_at);

  insert into public.bookings (
    room_id, club_id, requested_by, title, purpose,
    expected_attendance, period, status
  )
  values (
    p_room_id, v_club_id, auth.uid(), trim(p_title), nullif(trim(p_purpose), ''),
    p_expected_attendance, tstzrange(p_starts_at, p_ends_at, '[)'), 'pending'
  )
  returning id into v_booking_id;

  insert into public.audit_log (booking_id, actor_id, action, note)
  values (v_booking_id, auth.uid(), 'created', 'Booking request submitted');

  return v_booking_id;
end;
$$;

revoke all on function public.create_booking_request(uuid, text, text, integer, timestamptz, timestamptz) from public;
grant execute on function public.create_booking_request(uuid, text, text, integer, timestamptz, timestamptz) to authenticated;

-- 10. Dashboard read model: own-club bookings with room name.
--     security_invoker means the caller's RLS on bookings still applies.
create or replace view public.club_booking_list
with (security_invoker = true) as
select
  b.id,
  b.club_id,
  b.title,
  b.status,
  b.decision_reason,
  b.created_at,
  r.name as room_name,
  lower(b.period) as starts_at,
  upper(b.period) as ends_at
from public.bookings b
join public.rooms r on r.id = b.room_id;

grant select on public.club_booking_list to authenticated;

-- 11. RLS tightening.
-- Club leads: insert ONLY pending requests, as themselves, for their own active club.
drop policy if exists "bookings: club leads create for their own active club" on public.bookings;

create policy "bookings: club leads create pending requests for their own active club"
  on public.bookings for insert
  with check (
    requested_by = auth.uid()
    and status = 'pending'
    and decided_by is null
    and decided_at is null
    and decision_reason is null
    and club_id = public.current_user_club_id()
    and exists (
      select 1 from public.clubs c
      where c.id = bookings.club_id and c.status = 'active'
    )
  );

-- Club leads: cancel only. Any update must end in 'cancelled'. No rescheduling.
drop policy if exists "bookings: club leads cancel their own pending/approved booking" on public.bookings;

create policy "bookings: club leads cancel their own pending/approved booking"
  on public.bookings for update
  using (
    requested_by = auth.uid()
    and status in ('pending', 'approved')
  )
  with check (
    requested_by = auth.uid()
    and status = 'cancelled'
  );
