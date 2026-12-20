-- =========================================================
-- migration-006-cancel-booking.sql
-- Club leads cancel their own pending or approved booking, provided the
-- booking has not started and is more than one hour away. Authorization
-- comes from the existing cancel-only RLS policy (migration 005). This
-- function adds the time rule and writes the audit row atomically.
-- Run after migration-005.
-- =========================================================

create or replace function public.cancel_booking_request(
  p_booking_id uuid,
  p_reason text default null
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_row public.bookings%rowtype;
begin
  -- Read through RLS. If the caller cannot see the row, it is not found.
  select * into v_row
  from public.bookings
  where id = p_booking_id;

  if not found then
    raise exception 'Booking not found' using errcode = 'BK010';
  end if;

  if v_row.status not in ('pending', 'approved') then
    raise exception 'Only pending or approved bookings can be cancelled' using errcode = 'BK011';
  end if;

  if lower(v_row.period) <= now() + interval '1 hour' then
    raise exception 'Bookings within one hour of their start cannot be cancelled online. Contact an administrator.'
      using errcode = 'BK012';
  end if;

  -- RLS (cancel-only policy) authorizes this update. The row must end as 'cancelled'.
  update public.bookings
  set status = 'cancelled',
      decision_reason = nullif(trim(coalesce(p_reason, '')), '')
  where id = p_booking_id;

  insert into public.audit_log (booking_id, actor_id, action, note)
  values (
    p_booking_id,
    auth.uid(),
    'cancelled',
    coalesce(nullif(trim(coalesce(p_reason, '')), ''), 'Cancelled by club')
  );
end;
$$;

revoke all on function public.cancel_booking_request(uuid, text) from public;
grant execute on function public.cancel_booking_request(uuid, text) to authenticated;
