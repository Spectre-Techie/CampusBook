-- =========================================================
-- migration-009-registration-details.sql
-- Adds institutional registration metadata for club leads
-- (registration number, department, phone number) and student
-- organizations (host faculty/department, category, description)
-- so administrators can verify credentials before activation.
-- All columns are nullable for backward compatibility with
-- existing accounts and organizations.
-- Run after migration-008.
-- =========================================================

-- 1. Club lead institutional credentials on profiles
alter table public.profiles
  add column if not exists registration_number text,
  add column if not exists department text,
  add column if not exists phone_number text;

-- 2. Organization profile details on clubs
alter table public.clubs
  add column if not exists faculty_or_department text,
  add column if not exists category text,
  add column if not exists description text;

-- 3. Update handle_new_user() trigger to persist registration
--    details atomically at sign-up from auth user metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_club_id uuid;
  requested_club_name text;
begin
  requested_club_name := nullif(trim(coalesce(new.raw_user_meta_data->>'club_name', '')), '');

  if requested_club_name is not null then
    insert into public.clubs (
      name,
      status,
      faculty_or_department,
      category,
      description
    )
    values (
      requested_club_name,
      'pending',
      nullif(trim(coalesce(new.raw_user_meta_data->>'faculty_or_department', '')), ''),
      nullif(trim(coalesce(new.raw_user_meta_data->>'club_category', '')), ''),
      nullif(trim(coalesce(new.raw_user_meta_data->>'club_description', '')), '')
    )
    returning id into new_club_id;
  end if;

  insert into public.profiles (
    id,
    full_name,
    role,
    club_id,
    registration_number,
    department,
    phone_number
  )
  values (
    new.id,
    coalesce(nullif(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), ''), 'Unnamed User'),
    'club_lead',
    new_club_id,
    nullif(trim(coalesce(new.raw_user_meta_data->>'registration_number', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'department', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'phone_number', '')), '')
  );

  return new;
end;
$$;
