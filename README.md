# CampusBook

**Conflict-free venue reservation and facility governance for university student organizations.**

CampusBook replaces paper forms, informal messages, and double-booked halls with a centralized, database-enforced scheduling workflow. Student organization leaders inspect real-time venue availability and submit booking requests; facility and super administrators review requests, manage venues and organizations, and maintain an immutable audit trail.

---

## Core Guarantees

1. **Zero double-booking at the database layer:** A Postgres `GIST EXCLUDE` constraint (`bookings_room_id_blocked_period_excl`) enforces non-overlapping `[start, end + 15 min)` footprints across all approved bookings per venue. Even under concurrent admin approvals, Postgres rejects the second approval with SQLSTATE `23P01`.
2. **15-minute transition buffers & blackout protection:** Both approved bookings and institutional blackout windows store a trigger-maintained `blocked_period` footprint (`[start, end + 15 minutes)`). Requests overlapping a blackout or approved buffer are refused before insert.
3. **Atomic decisions & audit logging:** Request creation (`create_booking_request`), club-lead cancellation (`cancel_booking_request`), and admin approval/rejection (`decide_booking_request`) each write the booking mutation and its `audit_log` entry inside a single database transaction.
4. **Least-privilege Postgres security & RLS:** Direct table privileges are revoked from `anon` and minimized for `authenticated` (`migration-008`). Row-Level Security (`USING` + `WITH CHECK`) bounds every read and write by authenticated role and club membership.
5. **Privacy-preserving availability:** The `room_busy_periods` read model returns only busy time windows and blackout labels — never other organizations' names or event titles.

---

## Features Implemented

### Public & Authentication
- **Institutional Landing Page (`/`)**: Responsive marketing overview with an interactive illustrative venue schedule preview (zero live database queries for anonymous visitors) and role switcher.
- **Sign In (`/login`) & Club Registration (`/register`)**: Account creation registers organizations in `pending` status awaiting administrator verification, with clear pending confirmation feedback.

### Student Organization Workspace (`club_lead`)
- **Organization Dashboard (`/dashboard`)**: Status-aware views for `pending`, `suspended`, and `active` organizations; displays the organization's booking history from `club_booking_list` with inline confirmed cancellation (enforcing the 1-hour pre-start online cancellation lock).
- **Venue Availability & Request Flow (`/bookings/new`)**: Server-guarded for active organizations; live per-venue daily schedule inspection via `room_busy_periods`, client-side 15-minute buffer conflict preview, and authoritative server-side validation.

### Facility & Super Administrator Workspace (`facility_admin`, `super_admin`)
- **Booking Requests Queue (`/requests`)**: Real-time KPI cards, status-mix and venue-demand breakdowns, filter tabs, search, one-click approval (with `23P01` conflict mapping), and rejection modal requiring a reason.
- **Venue Management (`/rooms`)**: Collapsible venue creation form, active/inactive venue toggling, capacity/amenity configuration, and responsive table/card views.
- **Club Registry (`/clubs`)**: Live search across registered student organizations with one-click activation and suspension.
- **Reports (`/reports`)**: Reserved route for Phase 2 analytics and exports.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15.5 (App Router, Turbopack, Server Components, Server Actions) |
| **UI & Styling** | React 19, TypeScript 5, Tailwind CSS v4 |
| **Typography** | Modern University Editorial — `Newsreader` (display), `Public Sans` (UI/body), `IBM Plex Mono` (times, capacities, KPIs) |
| **Database & Auth** | Supabase (PostgreSQL 15+, `btree_gist`, Auth, Row-Level Security) |
| **Deployment** | Vercel + Supabase Cloud |

---

## Project Documentation

This repository is documentation-first:

| Document | Scope |
|---|---|
| [`PRD.md`](./PRD.md) | Problem statement, personas, functional/non-functional requirements, success metrics |
| [`MVP.md`](./MVP.md) | Phase 1 defense scope vs. deferred Phase 2/3 roadmap |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Schema, RLS policies, conflict-handling design, folder structure, testing |
| [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) | Forest Green + Warm-Neutral Slate palette, 3-role HCI typography scale, component specs |
| [`AI-AGENTS.md`](./AI-AGENTS.md) | Engineering invariants and coding conventions for contributors and AI agents |

---

## Getting Started

### Prerequisites
- Node.js 20+
- A Supabase project

### 1. Clone and install
```bash
git clone https://github.com/Spectre-Techie/CampusBook.git
cd CampusBook
npm install
```

### 2. Configure environment variables
Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
```bash
cp .env.local.example .env.local
```

Required variables in `.env.local` (never committed):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-key
```

Optional (for running the integration tests in `tests/`):
```env
TEST_LEAD_EMAIL=your-test-club-lead@example.com
TEST_LEAD_PASSWORD=your-test-password
```

### 3. Apply database schema and migrations
Run the SQL files in `supabase/` in order inside the Supabase SQL Editor:
1. `supabase/schema.sql`
2. `supabase/migration-002-club-registration.sql`
3. `supabase/migration-003-fix-profiles-rls.sql`
4. `supabase/migration-004-consistent-role-helper.sql`
5. `supabase/migration-005-booking-requests.sql`
6. `supabase/migration-006-cancel-booking.sql`
7. `supabase/migration-007-admin-decisions.sql`
8. `supabase/migration-008-least-privilege.sql`

### 4. Run locally
```bash
# Development server
npm run dev

# Production build & start
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000).

---

## Verification & Tests

### Static checks
```bash
npx tsc --noEmit
npm run lint
```

### Database & RLS integration tests
Each test uses the secret key strictly for setup/teardown and runs every assertion through an authenticated club-lead session so RLS and Postgres constraints are genuinely exercised:
```bash
node --env-file=.env.local tests/rls-booking.test.mjs
node --env-file=.env.local tests/booking-rules.test.mjs
node --env-file=.env.local tests/cancel-booking.test.mjs
```

---

## Project Structure

```text
app/
  page.tsx                   # Public landing page (static illustrative preview)
  layout.tsx                 # Root layout, 3-font system, OpenGraph/Twitter metadata
  icon.svg                   # CampusBook vector favicon
  apple-icon.tsx             # 180x180 Apple touch icon
  opengraph-image.tsx        # 1200x630 OpenGraph preview card
  twitter-image.tsx          # Twitter/X summary_large_image card
  (public)/                  # /login, /register
  (club)/                    # /dashboard, /bookings/new, /bookings/[id]
  (admin)/                   # /requests, /rooms, /clubs, /reports
components/
  landing/                   # LandingHeader, VenuePreviewCard, RoleSwitcher
  bookings/                  # BookingRequestForm, CancelBookingButton
  admin/                     # RequestsQueueClient
  skeletons/                 # SkeletonBlock + route loading.tsx support
lib/
  supabase/                  # Server & browser Supabase clients
  auth/                      # signIn, signUp, signOut Server Actions
  bookings/                  # rules, availability, actions, cancel, admin-actions
  rooms/                     # createRoom, toggleRoomActive Server Actions
  clubs/                     # updateClubStatus Server Action
  time/                      # Campus timezone (Africa/Lagos) utilities
  format/                    # Role and club-status display formatters
supabase/                    # Ordered PostgreSQL schema & migrations (001–008)
tests/                       # Authenticated RLS, booking-rules, and cancel suites
```

---

## Author

**Sadiq Ibrahim ("Spectre")** — B.Sc. Information and Communication Technology, Northwest University, Kano.
