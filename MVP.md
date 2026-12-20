# MVP Definition & Roadmap
## CampusBook

**Purpose:** Define the smallest version of the system that fully
demonstrates the research gap addressed in Chapter 2 (student-club booking,
zero double-booking, low-friction accountability) and is defensible as a
complete final-year project.

---

## 1. MVP Scope (Phase 1 — Required for Defense)

The MVP must demonstrate the full request-to-resolution lifecycle for a
single booking, end to end, with the double-booking guarantee provably
enforced.

### Included
- [ ] Authentication: email/password sign-up and login via Supabase Auth
      (open to any email address; unauthorized booking is gated by the
      `pending` → `active` Super Admin club approval workflow, not email
      domain restriction).
- [ ] Three roles: `club_lead`, `facility_admin`, `super_admin`, enforced via
      RLS (not just UI).
- [ ] Super Admin can create/edit/deactivate rooms.
- [ ] Super Admin can approve a club registration before it can book.
- [ ] Club lead can view a read-only availability calendar for all active
      rooms.
- [ ] Club lead can submit a booking request (room, date, time, title,
      purpose, expected attendance).
- [ ] System enforces the 15-minute buffer and blocks overlap with
      **approved** bookings at submission time (soft check) and at approval
      time (hard database constraint).
- [ ] Facility admin sees a queue of pending requests and can approve or
      reject (with a required reason on rejection).
- [ ] Club lead sees the live status of their own bookings (pending /
      approved / rejected / cancelled).
- [ ] Club lead can cancel their own pending or approved booking.
- [ ] Every status transition is written to `audit_log`.
- [ ] Basic responsive layout (desktop + mobile) following
      DESIGN-SYSTEM.md.

### Explicitly Deferred (not in MVP)
- Email/SMS notifications (in-app status only for MVP).
- No-show marking and the associated club accountability counter.
- Usage reports / analytics dashboard.
- Recurring blackout windows (MVP can support one-off blackout entries only,
  added manually by the Super Admin).
- Realtime live-updating calendar (MVP can use a manual refresh / revalidate
  pattern; Realtime subscription is a Phase 2 enhancement).

**Why this cut line:** every included item is required to prove the core
thesis of the project — that a lightweight, self-contained web architecture
can eliminate double-booking and reduce approval turnaround for student
clubs. Everything deferred is valuable but incremental, not load-bearing for
that claim.

---

## 2. Phase 2 (Post-MVP, Time Permitting Before Defense)

- [ ] No-show marking by facility admins and visible no-show count per club.
- [ ] In-app email notifications on status change (Supabase + simple
      transactional email).
- [ ] Recurring blackout windows (e.g., "every Monday 9–11am" lecture
      blocks).
- [ ] Supabase Realtime subscription so the calendar and request queue
      update live without a manual refresh.

## 3. Phase 3 (Stretch / Future Work Section of the Report)

- [ ] Usage analytics dashboard (bookings per room, busiest slots,
      approval/rejection rates) — can be written up as "future work" in the
      final report even if not fully implemented.
- [ ] SUS survey results integrated as a measured usability outcome.
- [ ] Cap on concurrent pending requests per club.
- [ ] Multi-campus / multi-faculty support (explicitly out of scope per
      PRD.md §3.2, included here only as a forward-looking note).

---

## 4. Definition of Done for MVP

The MVP is considered complete when all of the following are true:

1. A new club can register, be approved by a Super Admin, and successfully
   book a room through the full workflow without developer intervention.
2. A deliberate concurrency test (two simultaneous approval attempts on
   overlapping bookings) results in exactly one approval and one clean
   rejection — demonstrated live or recorded for the defense.
3. All RLS policies have been manually verified: a `club_lead` cannot view
   or modify another club's bookings, and cannot self-approve a request.
4. The system runs end-to-end on the chosen hosting setup (Vercel +
   Supabase Cloud) from a clean deployment, not only on a local machine.
5. The written report's Chapter 2 research gaps (population gap,
   practical-knowledge gap, architectural accessibility gap) each have a
   traceable answer in the shipped MVP:
   - Population gap → the club-specific booking workflow itself.
   - Practical-knowledge gap → the approval workflow + audit trail (no-show
     tracking deferred to Phase 2, but the audit trail that would support it
     ships in MVP).
   - Architectural accessibility gap → the Next.js + Supabase stack choice,
     documented in ARCHITECTURE.md §2.

---

## 5. Suggested Build Order

1. Database schema + RLS policies (ARCHITECTURE.md §3–4) — get this right
   first; everything else depends on it.
2. Auth + role assignment flow.
3. Room CRUD (Super Admin).
4. Availability calendar (read-only).
5. Booking request form + soft conflict check.
6. Admin request queue + approve/reject flow + hard constraint handling.
7. Club-facing booking status view + cancel action.
8. Audit log wiring across all of the above.
9. Responsive pass against DESIGN-SYSTEM.md.
10. Concurrency test + RLS verification pass.

---

## 6. Pre-Launch Checklist

- [ ] Configure custom SMTP in Supabase and re-enable email confirmation
      before going live — confirmation is disabled during development because
      Supabase's shared email sender is unreliable for new projects.
