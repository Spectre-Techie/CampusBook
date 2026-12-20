-- =========================================================
-- booking-rules-test.sql
-- Run in the Supabase SQL Editor AFTER migration-005.
-- One transaction, rolled back at the end, so no test data remains.
-- A failing check stops the script and names the check.
-- If the script finishes without an error, every check passed.
-- Requires at least one profile with role = 'club_lead'.
-- =========================================================

begin;

do $$
begin
  if not exists (select 1 from public.profiles where role = 'club_lead') then
    raise exception 'SETUP: need at least one club_lead profile';
  end if;
end $$;

create or replace function pg_temp.day() returns date
language sql stable as $$
  select (now() at time zone 'Africa/Lagos')::date + 30
$$;

create or replace function pg_temp.t(p_day date, p_hhmm text) returns timestamptz
language sql stable as $$
  select (p_day::text || ' ' || p_hhmm)::timestamp at time zone 'Africa/Lagos'
$$;

create or replace function pg_temp.check(p_label text, p_stmt text, p_expected text)
returns void
language plpgsql as $$
declare
  v_got text := 'OK';
begin
  begin
    execute p_stmt;
  exception when others then
    v_got := sqlstate;
  end;

  if v_got is distinct from p_expected then
    raise exception 'FAILED: % (expected %, got %)', p_label, p_expected, v_got;
  end if;

  raise notice 'PASSED: %', p_label;
end;
$$;

create or replace function pg_temp.approve(p_title text) returns void
language sql security definer as $$
  update public.bookings set status = 'approved', decided_at = now() where title = p_title
$$;

-- Fixtures (as postgres, bypassing RLS)
insert into public.clubs (id, name, status)
values ('22222222-2222-2222-2222-222222222222', 'TEST Club', 'active');

insert into public.rooms (id, name, capacity, is_active)
values ('11111111-1111-1111-1111-111111111111', 'TEST Room', 50, true);

update public.profiles
set club_id = '22222222-2222-2222-2222-222222222222'
where id = (select id from public.profiles where role = 'club_lead' limit 1);

insert into public.blackout_windows (room_id, label, period)
values (
  '11111111-1111-1111-1111-111111111111',
  'TEST lecture',
  tstzrange(pg_temp.t(pg_temp.day(), '09:00'), pg_temp.t(pg_temp.day(), '11:00'), '[)')
);

-- Sign in as the club lead, then drop to the app's role.
select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (select id from public.profiles where role = 'club_lead' limit 1),
    'role', 'authenticated'
  )::text,
  true
);
set local role authenticated;

-- Approved booking 14:00-16:00 (footprint ends 16:15)
select pg_temp.check('A: 14:00-16:00 request accepted',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST A', null, 40,
        pg_temp.t(pg_temp.day(), '14:00'), pg_temp.t(pg_temp.day(), '16:00')) $s$,
  'OK');

select pg_temp.check('A: admin approves',
  $s$ select pg_temp.approve('TEST A') $s$,
  'OK');

-- 16:10 start is inside A's buffer -> must be rejected
select pg_temp.check('Buffer after A: 16:10 start rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST overlap', null, 40,
        pg_temp.t(pg_temp.day(), '16:10'), pg_temp.t(pg_temp.day(), '17:00')) $s$,
  'BK003');

-- 16:15 start is exactly 15 minutes after A ends -> must be accepted
select pg_temp.check('Exact 15-min gap after A: 16:15 start accepted',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST B', null, 40,
        pg_temp.t(pg_temp.day(), '16:15'), pg_temp.t(pg_temp.day(), '17:00')) $s$,
  'OK');

select pg_temp.check('B: admin approves (15-min gap)',
  $s$ select pg_temp.approve('TEST B') $s$,
  'OK');

-- Ends 10 minutes before A starts -> buffer violated, must be rejected
select pg_temp.check('Buffer before A: ends 13:50 rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST gap ten', null, 40,
        pg_temp.t(pg_temp.day(), '12:00'), pg_temp.t(pg_temp.day(), '13:50')) $s$,
  'BK003');

-- Ends exactly 15 minutes before A starts -> must be accepted
select pg_temp.check('Exact 15-min gap before A: ends 13:45 accepted',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST C', null, 40,
        pg_temp.t(pg_temp.day(), '12:00'), pg_temp.t(pg_temp.day(), '13:45')) $s$,
  'OK');

-- Blackout 09:00-11:00 (footprint ends 11:15). 11:10 start is inside it.
select pg_temp.check('Blackout buffer: 11:10 start rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST blackout', null, 40,
        pg_temp.t(pg_temp.day(), '11:10'), pg_temp.t(pg_temp.day(), '12:00')) $s$,
  'BK007');

select pg_temp.check('Blackout buffer: 11:15 start accepted',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST D', null, 40,
        pg_temp.t(pg_temp.day(), '11:15'), pg_temp.t(pg_temp.day(), '12:00')) $s$,
  'OK');

-- Business rules
select pg_temp.check('Duration: 20 minutes rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST short', null, 10,
        pg_temp.t(pg_temp.day(), '18:00'), pg_temp.t(pg_temp.day(), '18:20')) $s$,
  'BK004');

select pg_temp.check('Past start rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST past', null, 10,
        pg_temp.t(pg_temp.day() - 40, '10:00'), pg_temp.t(pg_temp.day() - 40, '11:00')) $s$,
  'BK005');

select pg_temp.check('Attendance above capacity rejected',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST big', null, 60,
        pg_temp.t(pg_temp.day(), '18:00'), pg_temp.t(pg_temp.day(), '19:00')) $s$,
  'BK002');

-- RLS: a club lead cannot insert an already-approved booking directly
select pg_temp.check('RLS: direct insert as approved is rejected',
  $s$ insert into public.bookings (room_id, club_id, requested_by, title, period, status)
      values ('11111111-1111-1111-1111-111111111111',
              '22222222-2222-2222-2222-222222222222',
              auth.uid(), 'TEST X',
              tstzrange(pg_temp.t(pg_temp.day(), '18:00'), pg_temp.t(pg_temp.day(), '19:00'), '[)'),
              'approved') $s$,
  '42501');

-- RLS: a suspended club cannot submit
reset role;
update public.clubs set status = 'suspended' where id = '22222222-2222-2222-2222-222222222222';
set local role authenticated;

select pg_temp.check('RLS: suspended club cannot request',
  $s$ select public.create_booking_request('11111111-1111-1111-1111-111111111111',
        'TEST suspended', null, 10,
        pg_temp.t(pg_temp.day(), '20:00'), pg_temp.t(pg_temp.day(), '21:00')) $s$,
  '42501');

reset role;
update public.clubs set status = 'active' where id = '22222222-2222-2222-2222-222222222222';
set local role authenticated;

-- Database backstop: an admin approval that overlaps an approved booking is refused
reset role;
insert into public.bookings (room_id, club_id, requested_by, title, period, status)
values (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  (select id from public.profiles where role = 'club_lead' limit 1),
  'TEST P',
  tstzrange(pg_temp.t(pg_temp.day(), '15:00'), pg_temp.t(pg_temp.day(), '15:30'), '[)'),
  'pending'
);
set local role authenticated;

select pg_temp.check('DB backstop: overlapping approval refused',
  $s$ select pg_temp.approve('TEST P') $s$,
  '23P01');

-- Busy-period read model returns approved bookings and the blackout, with no titles
do $$
begin
  if (select count(*) from public.room_busy_periods(
        '11111111-1111-1111-1111-111111111111', pg_temp.day())) < 3 then
    raise exception 'FAILED: room_busy_periods should return A, B and the blackout';
  end if;
  raise notice 'PASSED: busy periods return approved bookings and blackout';
end $$;

rollback;
