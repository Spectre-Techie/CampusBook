-- Replace handle_new_user() to also create and link a club at
-- registration time, when the signup provides a club_name.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_club_id uuid;
  requested_club_name text;
begin
  requested_club_name := new.raw_user_meta_data->>'club_name';

  if requested_club_name is not null and length(trim(requested_club_name)) > 0 then
    insert into public.clubs (name, status)
    values (trim(requested_club_name), 'pending')
    returning id into new_club_id;
  end if;

  insert into public.profiles (id, full_name, role, club_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Unnamed User'),
    'club_lead',
    new_club_id
  );

  return new;
end;
$$;
