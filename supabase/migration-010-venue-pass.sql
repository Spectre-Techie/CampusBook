-- =========================================================
-- migration-010-venue-pass.sql
-- Read-only public permit verification RPC for campus security
-- scanning a Digital Venue Pass QR code.
-- Keeps least-privilege table grants intact (anon still has
-- zero direct SELECT privileges on any table) and exposes only
-- non-sensitive permit fields for a single booking UUID.
-- Run after migration-009.
-- =========================================================

create or replace function public.verify_booking_pass(p_booking_id uuid)
returns table (
  booking_id uuid,
  status text,
  title text,
  organization_name text,
  venue_name text,
  venue_location text,
  venue_capacity integer,
  expected_attendance integer,
  starts_at timestamptz,
  ends_at timestamptz,
  decided_at timestamptz,
  decision_reason text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    b.id as booking_id,
    b.status,
    b.title,
    c.name as organization_name,
    r.name as venue_name,
    r.location as venue_location,
    r.capacity as venue_capacity,
    b.expected_attendance,
    lower(b.period) as starts_at,
    upper(b.period) as ends_at,
    b.decided_at,
    b.decision_reason
  from public.bookings b
  join public.clubs c on c.id = b.club_id
  join public.rooms r on r.id = b.room_id
  where b.id = p_booking_id;
$$;

revoke all on function public.verify_booking_pass(uuid) from public;
grant execute on function public.verify_booking_pass(uuid) to anon, authenticated;
