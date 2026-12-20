# Architecture Document
## CampusBook — Technical Design

**Version:** 1.0
**Stack:** Next.js 14+ (App Router) · Supabase (Postgres, Auth, RLS, Realtime) · Tailwind CSS · Vercel (hosting)

---

## 1. System Overview

CampusBook is a server-rendered Next.js application backed entirely by
Supabase for persistence, authentication, and authorization. There is no
separate backend service — Supabase's Postgres database, combined with
Row-Level Security (RLS) policies, acts as the authorization layer, and
Next.js Server Actions / Route Handlers act as the application layer between
the UI and the database.

This architecture was chosen deliberately for a final-year project scope: it
avoids maintaining a separate backend server, uses one hosted Postgres
instance as the single source of truth, and lets the database itself enforce
the one invariant that matters most — no double bookings — rather than
relying on application code alone.

```
┌─────────────────────────┐
│        Browser           │
│  (Club Lead / Admin UI)  │
└───────────┬──────────────┘
            │ HTTPS
┌───────────▼──────────────┐
│   Next.js (App Router)   │
│  - Server Components     │
│  - Server Actions        │
│  - Route Handlers (API)  │
└───────────┬──────────────┘
            │ Supabase JS client (service role for admin ops,
            │ user-scoped client for RLS-governed ops)
┌───────────▼──────────────┐
│        Supabase          │
│  - Postgres (data)       │
│  - Auth (JWT)             │
│  - Row-Level Security     │
│  - Realtime (optional)    │
│  - Storage (optional)     │
└───────────────────────────┘
```

---

## 2. Technology Choices & Rationale

| Layer | Choice | Rationale |
|---|---|---|
| Frontend framework | Next.js (App Router) | Server Components reduce client JS; Server Actions remove the need for a hand-rolled REST API for most mutations |
| Database | Supabase Postgres | Native support for `EXCLUDE` constraints and `tstzrange`, which solve the double-booking problem at the data layer |
| Auth | Supabase Auth | Built-in email/password + JWT issuance; integrates directly with RLS via `auth.uid()` |
| Authorization | Postgres Row-Level Security | Enforces role-based access at the database level — cannot be bypassed by a bug in the UI layer |
| Styling | Tailwind CSS | Matches the design system's token-based approach (see DESIGN-SYSTEM.md) |
| Hosting | Vercel (app) + Supabase Cloud (data) | Zero server maintenance, fits the "zero recurring infrastructure cost" constraint from the research gap analysis |

---

## 3. Database Schema

All tables live in the `public` schema and reference Supabase's built-in
`auth.users` table for identity.

### 3.1 `profiles`
Extends `auth.users` with application-specific fields.

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('club_lead', 'facility_admin', 'super_admin')),
  club_id uuid references clubs(id),            -- null for admins
  created_at timestamptz not null default now()
);
```

### 3.2 `clubs`
```sql
create table clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  no_show_count integer not null default 0,
  created_at timestamptz not null default now()
);
```

### 3.3 `rooms`
```sql
create table rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  capacity integer not null,
  amenities text[] default '{}',
  is_active boolean not null default true
);
```

### 3.4 `blackout_windows`
Recurring or one-off periods a room cannot be booked by clubs (e.g. lecture
hours).

```sql
create table blackout_windows (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  label text not null,
  period tstzrange not null,
  is_recurring boolean not null default false
);
```

### 3.5 `bookings`
The core table. The `period` column plus a Postgres `EXCLUDE` constraint is
what guarantees zero double-bookings at the database level — this is
intentionally not left to application code.

```sql
create table bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id),
  club_id uuid not null references clubs(id),
  requested_by uuid not null references profiles(id),
  title text not null,
  purpose text,
  expected_attendance integer,
  period tstzrange not null,               -- e.g. '[2026-12-01 14:00, 2026-12-01 16:00)'
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled', 'no_show')),
  decided_by uuid references profiles(id),
  decision_reason text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,

  -- Zero double-booking guarantee: no two APPROVED bookings for the same
  -- room may have overlapping periods, enforced by Postgres itself.
  exclude using gist (
    room_id with =,
    period with &&
  ) where (status = 'approved')
);
```

`period` is stored with a 15-minute buffer already applied at the application
layer before insert (FR-9 in the PRD), so the exclusion constraint also
implicitly protects the buffer window.

### 3.6 `audit_log`
Every state transition is recorded explicitly, independent of Postgres's
own WAL, so it can be queried and reported on directly.

```sql
create table audit_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id),
  actor_id uuid not null references profiles(id),
  action text not null,       -- 'created' | 'approved' | 'rejected' | 'cancelled' | 'no_show'
  note text,
  created_at timestamptz not null default now()
);
```

---

## 4. Row-Level Security (RBAC Enforcement)

RLS policies are the real authorization layer — the Next.js app never trusts
its own UI logic to prevent unauthorized access.

```sql
alter table bookings enable row level security;

-- Club leads can see their own club's bookings
create policy "club leads view own club bookings"
  on bookings for select
  using (
    club_id = (select club_id from profiles where id = auth.uid())
    or
    (select role from profiles where id = auth.uid()) in ('facility_admin', 'super_admin')
  );

-- Club leads can only insert bookings for their own club
create policy "club leads create bookings for own club"
  on bookings for insert
  with check (
    club_id = (select club_id from profiles where id = auth.uid())
    and (select status from clubs where id = club_id) = 'active'
  );

-- Only facility admins / super admins can update status to approved/rejected
create policy "admins decide on bookings"
  on bookings for update
  using ((select role from profiles where id = auth.uid()) in ('facility_admin', 'super_admin'));

-- Club leads can cancel (update to 'cancelled') only their own pending/approved bookings
create policy "club leads cancel own bookings"
  on bookings for update
  using (
    requested_by = auth.uid()
    and status in ('pending', 'approved')
  )
  with check (status = 'cancelled');
```

Equivalent policies apply to `rooms` (read: all authenticated users; write:
`super_admin` only), `clubs` (read: all; write: `super_admin` only), and
`profiles` (users read their own row; `facility_admin`/`super_admin` read all;
`super_admin` updates roles/club assignments via a zero-argument
`SECURITY DEFINER` helper `public.current_user_role()` scoped to `auth.uid()`
so `profiles` policies do not trigger PostgreSQL `42P17` policy self-recursion).

---

## 5. Application Layer (Next.js)

### 5.1 Route / Folder Structure
```
app/
  (public)/
    login/
    register/
  (club)/
    dashboard/              -- availability calendar + "my bookings"
    bookings/new/           -- booking request form
    bookings/[id]/          -- booking detail + cancel action
  (admin)/
    requests/                -- pending request queue
    rooms/                   -- room CRUD (super_admin)
    clubs/                   -- club registry CRUD (super_admin)
    reports/                 -- usage dashboards
  api/
    bookings/route.ts         -- fallback REST handler (webhooks/integrations)
lib/
  supabase/
    server.ts                 -- server-side Supabase client (cookies-based auth)
    client.ts                 -- browser Supabase client
  bookings/
    conflict-check.ts         -- pre-submit overlap check (mirrors DB constraint for fast UX feedback)
    buffer.ts                 -- applies the 15-minute buffer to a requested period
```

### 5.2 Mutation Pattern
All writes (create booking, approve, reject, cancel) are implemented as
Next.js **Server Actions**, not client-side fetches to a custom API, except
where an external integration (e.g., a future calendar sync) needs a stable
REST endpoint. Server Actions run with the user's session-scoped Supabase
client, so RLS is enforced identically to any other access path — there is
no privileged bypass in the application code.

### 5.3 Conflict Handling Flow
1. Client-side: as the user fills the booking form, a lightweight query
   checks for overlapping `approved` bookings and renders an inline warning
   (UX convenience only — §5.2 of DESIGN-SYSTEM.md).
2. Server Action: on submit, the booking is inserted with `status = 'pending'`.
   No conflict check is needed at insert time because `pending` bookings
   don't conflict with anything yet.
3. On **approval**, the admin's update attempts to set `status = 'approved'`.
   If this violates the `EXCLUDE` constraint (another booking was approved
   first), Postgres rejects the transaction outright. The Server Action
   catches this specific error and returns a clear message: "This slot was
   just approved for another club. Please choose a different request to
   approve or ask the requester to resubmit."

This two-stage design (soft check on submit, hard constraint on approval)
means the single moment that matters most — final confirmation — is
guaranteed correct by the database itself, not by application logic that
could contain a race condition.

### 5.4 Notifications
- v1: in-app status indicator only (polling or Supabase Realtime
  subscription on the `bookings` table filtered to the user's `club_id`).
- v1.1 (stretch): Supabase's built-in email, triggered via a Postgres
  function + `pg_net` webhook on status change, or a simple Vercel Cron job
  that emails a daily digest of decisions.

---

## 6. Security Considerations

- All role checks live in RLS policies, never solely in middleware or UI
  conditionals.
- The Supabase **service role key** is never exposed to the client and is
  only used server-side for the small number of operations that must bypass
  RLS (e.g., initial club approval before a `profiles` row with a role
  exists).
- No institutional email domain exists for students, so sign-up is open to
  any email address. The real gate against unauthorized use is the club
  approval workflow: every new registration creates a club with
  status = 'pending', and the bookings RLS policy (see §4) already blocks any
  booking from a club until a super_admin manually reviews and sets its
  status to 'active'. This review step is the actual security boundary, not
  email verification.
- Rate limiting on booking submission (e.g., via Vercel Edge Middleware) to
  prevent spam/bulk speculative bookings.

---

## 7. Testing Strategy

| Test type | Target |
|---|---|
| Concurrency/stress test | Fire simultaneous approval requests for overlapping bookings; verify exactly one succeeds and the constraint rejects the rest |
| RLS policy tests | Verify a `club_lead` cannot read/write another club's bookings, cannot approve its own request, etc. |
| E2E (Playwright) | Full happy-path: register club → login → submit booking → admin approves → status reflects in club dashboard |
| Usability | SUS survey with pilot club leads and facility staff (ties back to PRD §7) |

---

## 8. Deployment

- **App:** Vercel, connected to the Git repository, preview deployments per
  branch/PR.
- **Database:** Supabase Cloud (hosted Postgres + Auth), single project —
  no separate staging database required for a project of this scope, though
  a second Supabase project can be used for pre-defense testing if desired.
- **Environment variables:** `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client-safe), `SUPABASE_SECRET_KEY`
  (server-only, never bundled to the client).
