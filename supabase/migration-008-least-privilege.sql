-- migration-008-least-privilege.sql
-- Least privilege for application roles. RLS remains the row-level boundary;
-- this removes privileges the app never uses, including TRUNCATE, which RLS
-- does not control.

-- anon: no direct table access at all. Public pages do not query these tables.
revoke all on public.bookings, public.audit_log, public.blackout_windows,
  public.clubs, public.profiles, public.rooms from anon;

-- authenticated: start from nothing, then grant only what each table needs.
revoke all on public.bookings, public.audit_log, public.blackout_windows,
  public.clubs, public.profiles, public.rooms from authenticated;

grant select on public.bookings, public.blackout_windows, public.clubs,
  public.profiles, public.rooms to authenticated;

grant insert, update on public.bookings to authenticated;
grant insert, update on public.clubs to authenticated;
grant insert, update on public.rooms to authenticated;
grant update on public.profiles to authenticated;
grant insert, select on public.audit_log to authenticated;
grant insert on public.blackout_windows to authenticated;
