# Product Requirements Document (PRD)
## CampusBook — Student Club Event & Venue Booking System

**Version:** 1.0
**Status:** Draft for Development
**Owner:** Sadiq Ibrahim (Spectre)
**Stack:** Next.js (App Router) + Supabase

---

## 1. Executive Summary

CampusBook is a web-based venue reservation platform purpose-built for student-led
organizations. It replaces informal, paper-based, or ad-hoc room-booking processes
with a centralized system that gives club leaders self-service visibility into
venue availability, enforces conflict-free scheduling through database-level
constraints, and gives facility administrators a lightweight approval and
oversight workflow.

The system is scoped as a final-year academic project built to production
standards: a small, coherent feature set implemented cleanly, rather than a
large feature set implemented shallowly.

---

## 2. Problem Statement

Across most university campuses, venue booking for co-curricular activities
(club meetings, workshops, seminars, society events) is handled informally —
through physical sign-up sheets, WhatsApp messages to facility officers, or
verbal agreements. This produces four recurring failure modes:

1. **Double bookings** — two clubs reserve the same room for overlapping times
   because no single source of truth exists.
2. **No accountability trail** — when a room is misused or a booking is
   abandoned, there is no record of who approved it or why.
3. **Slow turnaround** — requests routed through physical offices or informal
   channels can take days to confirm, even when the room is free.
4. **"Ghost bookings"** — clubs reserve space and never show up, blocking
   availability for others with no consequence or visibility.

Existing commercial solutions (Ad Astra, Localist, EMS) are built for
institution-wide academic timetabling and are too costly and too complex to
deploy for student-organization-level coordination. Existing academic
prototypes largely address the backend scheduling problem but do not address
the handover friction (legitimacy checks, no-show tracking, physical access
coordination).

---

## 3. Goals and Non-Goals

### 3.1 Goals
- Give club leaders a self-service way to check room availability and submit
  booking requests without visiting an office.
- Eliminate double-booking entirely through database-level time-interval
  constraints, not just application-level checks.
- Give facility administrators a single dashboard to approve, reject, and
  track all room usage.
- Keep a complete, timestamped audit trail of every booking decision.
- Ship something a single developer can build, test, and defend within a
  final-year project timeline, using a stack (Next.js + Supabase) that avoids
  server-maintenance overhead.

### 3.2 Non-Goals (explicitly out of scope for v1)
- Academic lecture/exam timetabling (this system is for co-curricular space
  only, not core academic scheduling).
- Seat-level or equipment-level inventory optimization (e.g., chair counts,
  AV inventory tracking).
- Payment processing or paid venue rentals.
- Native mobile apps (the web app will be responsive, not a separate app).
- Multi-campus/multi-institution tenancy.

---

## 4. User Personas

| Persona | Description | Primary Needs |
|---|---|---|
| **Club Executive** | Elected/appointed leader of a registered student organization (e.g., NASES, debate club) | Check availability fast, submit a request, know the status without chasing anyone |
| **Facility Administrator** | Staff member responsible for approving and overseeing room usage | See all pending requests in one place, approve/reject with a reason, see a club's history before approving |
| **Super Admin / ICT Unit** | Manages rooms, club registry, and system configuration | Add/remove rooms, register/deactivate clubs, view system-wide usage reports |

---

## 5. Functional Requirements

### 5.1 Authentication & Roles
- FR-1: Users authenticate via Supabase Auth (email/password; sign-up is open
  to any email address since no institutional student email domain exists —
  Super Admin approval of each `pending` club in FR-3 is the actual security
  boundary, not email verification).
- FR-2: Three roles exist: `club_lead`, `facility_admin`, `super_admin`,
  enforced via Row-Level Security, not just UI gating.
- FR-3: A new club account must be approved by a Super Admin before it can
  submit booking requests (prevents unregistered/fake clubs from booking).

### 5.2 Room & Availability Management
- FR-4: Super Admins can create, edit, and deactivate rooms, each with a
  name, capacity, location, and a list of amenities (projector, mic, etc.).
- FR-5: Any authenticated club lead can view a calendar of room availability
  without needing to submit a request first.
- FR-6: Rooms can carry recurring blackout windows (e.g., recurring lecture
  hours) that are not bookable by clubs.

### 5.3 Booking Workflow
- FR-7: A club lead submits a booking request specifying room, date, start
  time, end time, event title, expected attendance, and purpose.
- FR-8: The system rejects, at submission time, any request that overlaps an
  existing **approved** booking or a blackout window for that room — this
  check happens at the database layer, not only in the UI.
- FR-9: A configurable buffer period (default 15 minutes) is enforced between
  consecutive bookings in the same room to allow for transition.
- FR-10: Every submitted request enters a `pending` state and is visible to
  facility admins in a request queue.
- FR-11: Facility admins can approve or reject a request, optionally with a
  comment (required on rejection).
- FR-12: Club leads receive a visible status change (and optionally an email
  notification) when their request is approved or rejected.
- FR-13: A club lead can cancel their own pending or approved booking before
  its start time.

### 5.4 Accountability & No-Show Tracking
- FR-14: Facility admins can mark a completed booking as `no_show` if the
  club did not use the room.
- FR-15: A club's no-show count is visible to admins reviewing that club's
  future requests (supports informal accountability, not automated bans in
  v1).

### 5.5 Reporting
- FR-16: Super Admins can view aggregate usage reports: bookings per room,
  busiest time slots, approval/rejection rate, and no-show rate, over a
  selected date range.

---

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Correctness** | Zero tolerance for double-booking under concurrent submission — verified with a documented stress test |
| **Performance** | Availability calendar must load in under 2 seconds for a 90-day window on a typical campus Wi-Fi connection |
| **Security** | All data access governed by Supabase RLS policies, not application-layer checks alone; no role can read/write data outside its scope |
| **Usability** | A first-time club lead must be able to submit a valid booking request without guidance, validated via a System Usability Scale (SUS) survey |
| **Availability** | System should be usable without requiring any dedicated server maintenance (fits the project's zero-recurring-cost constraint) |
| **Auditability** | Every state change on a booking (created, approved, rejected, cancelled, no-show) is timestamped and attributed to a user |

---

## 7. Success Metrics

- 100% elimination of double-bookings in testing (automated concurrency test
  + manual QA).
- Average time from request submission to admin decision reduced relative to
  the manual baseline (measured via a simple before/after comparison with
  facility staff).
- SUS score of 70+ from a pilot group of club presidents and facility staff.
- All core user stories demonstrable end-to-end in the final defense.

---

## 8. Assumptions & Constraints

- The institution has a finite, manageable number of bookable rooms (tens,
  not hundreds) — this shapes UI choices (a simple calendar/grid is
  sufficient; no need for complex filtering/search at scale).
- Club registration data (which clubs exist) is seeded/maintained manually by
  the Super Admin rather than synced from an external HR/SIS system.
- Email delivery (for notifications) can rely on Supabase's built-in email or
  a lightweight transactional provider — this is a nice-to-have, not a
  blocker for the core workflow.
- This is an academic deliverable: scope is deliberately kept to what one
  developer can build, test, and defend confidently, not what a commercial
  product team would build.

---

## 9. Open Questions

- Should club leads be able to see *who* is in the room before them, or only
  that the slot is unavailable (privacy vs. transparency trade-off)?
- Should there be a cap on how many pending requests a single club can have
  at once, to discourage speculative over-booking?
