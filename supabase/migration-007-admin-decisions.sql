-- migration-007-admin-decisions.sql
-- Admin decisions go through one database function. The status change and
-- its audit row share a transaction. The admin UPDATE policy is replaced
-- with one that cannot change anything except the decision fields.

-- 1. Decision function. Security definer is NOT used: it runs as the caller
--    so RLS still authorizes the admin role, and the function adds the
--    pending-only rule and the atomic audit row.
create or replace function public.decide_booking_request(
  p_booking_id uuid,
  p_decision text,
  p_reason text default null
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_row public.bookings%rowtype;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision' using errcode = 'BK020';
  end if;

  if p_decision = 'rejected' and (v_reason is null or char_length(v_reason) < 3) then
    raise exception 'A rejection reason is required' using errcode = 'BK021';
  end if;

  select * into v_row from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'Booking not found' using errcode = 'BK010';
  end if;

  if v_row.status <> 'pending' then
    raise exception 'Only pending requests can be decided' using errcode = 'BK022';
  end if;

  -- The admin UPDATE policy (below) authorizes this change. The exclusion
  -- constraint rejects an approval that overlaps an approved booking (23P01).
  update public.bookings
  set status = p_decision,
      decided_by = auth.uid(),
      decided_at = now(),
      decision_reason = case when p_decision = 'rejected' then v_reason else null end
  where id = p_booking_id;

  insert into public.audit_log (booking_id, actor_id, action, note)
  values (
    p_booking_id,
    auth.uid(),
    p_decision,
    coalesce(v_reason, case when p_decision = 'approved' then 'Approved by administrator' else 'Rejected' end)
  );
end;
$$;

revoke all on function public.decide_booking_request(uuid, text, text) from public;
grant execute on function public.decide_booking_request(uuid, text, text) to authenticated;

-- 2. Replace the admin UPDATE policy. USING limits which rows an admin may
--    touch; WITH CHECK limits what the row may become. An admin may move a
--    pending row to approved or rejected, and nothing else. No changes to
--    title, period, room, club, or to cancelled or decided rows.
drop policy if exists "bookings: admins decide (approve/reject)" on public.bookings;

create policy "bookings: admins decide (approve/reject)"
  on public.bookings for update
  using (
    public.current_user_role() in ('facility_admin', 'super_admin')
    and status = 'pending'
  )
  with check (
    public.current_user_role() in ('facility_admin', 'super_admin')
    and status in ('approved', 'rejected')
  );

-- 3. Keep the club cancel policy as it is (migration-005). It is unchanged.
