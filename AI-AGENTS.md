# AI-AGENTS.md
## Instructions for AI Coding Assistants Working on CampusBook

This file is the single source of truth for any AI coding agent (Claude
Code, Cursor, Copilot Workspace, or similar) operating on this repository.
Read this before making any change. It exists to keep contributions —
human or AI-generated — consistent with the decisions already made in
`PRD.md`, `ARCHITECTURE.md`, and `DESIGN-SYSTEM.md`.

---

## 1. Source of Truth Hierarchy

When a request conflicts with what's already documented, resolve it in this
order:

1. **ARCHITECTURE.md** — schema, RLS policies, and the conflict-handling
   flow are load-bearing. Do not change the `bookings.period` exclusion
   constraint, the RLS policy structure, or the three-role model without
   explicit instruction from the project owner.
2. **PRD.md** — feature scope. Do not silently add features beyond the
   functional requirements listed (no payments, no multi-campus support, no
   native mobile app) unless asked.
3. **DESIGN-SYSTEM.md** — visual and interaction standards. Use the defined
   tokens (colors, spacing, type scale) rather than inventing new ones.
4. **MVP.md** — phase sequencing. Don't build Phase 2/3 features while
   Phase 1 is incomplete, even if asked for "something extra" — flag the
   scope question instead of expanding silently.

If a task is genuinely ambiguous against these documents, say so and ask,
rather than guessing and proceeding.

---

## 2. Non-Negotiable Invariants

These exist because they are the core correctness guarantees of the system.
An agent must never weaken them to make a feature "easier" to implement:

- **No double-booking, ever.** The `EXCLUDE` constraint on `bookings.period`
  for `status = 'approved'` is the actual guarantee — not a client-side
  check. Any new booking-related code must go through the same insert/update
  path that respects this constraint. Never add a code path that writes
  `status = 'approved'` directly without going through the admin decision
  flow.
- **RLS is the authorization boundary, not the UI.** Never write a Server
  Action or API route that uses the Supabase **service role key** to bypass
  RLS for a normal user-facing operation. The service role key is reserved
  for the specific bootstrap operations named in ARCHITECTURE.md §6.
- **Every status change is attributable.** Any code that changes a
  booking's `status` must also write a row to `audit_log` with the acting
  `profile.id`. Do not add a status transition that skips this.

---

## 3. Coding Conventions

- **Language/stack:** TypeScript throughout. Next.js App Router conventions
  (Server Components by default; `"use client"` only where interactivity
  genuinely requires it — forms, calendar interactions, realtime
  subscriptions).
- **Mutations:** Use Server Actions for all user-facing writes, per
  ARCHITECTURE.md §5.2. Only add a Route Handler under `app/api/` when an
  external system (not the CampusBook UI itself) needs to call it.
- **Supabase clients:** Use `lib/supabase/server.ts` in Server
  Components/Actions and `lib/supabase/client.ts` in Client Components.
  Never instantiate a Supabase client with the service role key outside of
  files explicitly scoped for bootstrap/admin operations.
- **Styling:** Tailwind utility classes mapped to the tokens in
  DESIGN-SYSTEM.md. Don't introduce one-off hex colors or spacing values
  outside the defined scale.
- **Naming:** Database tables/columns in `snake_case` (Postgres convention);
  TypeScript variables/functions in `camelCase`; React components in
  `PascalCase`.
- **Error handling:** Surface database constraint violations (e.g., the
  booking exclusion constraint) as specific, user-readable messages — never
  a generic "Something went wrong." See ARCHITECTURE.md §5.3 for the exact
  expected message on approval conflicts.

---

## 4. What an Agent Should Do Before Writing Code

1. Check which document governs the area being touched (schema →
   ARCHITECTURE.md, feature scope → PRD.md, UI → DESIGN-SYSTEM.md, phase →
   MVP.md).
2. If adding a new table or column, update the relevant section of
   ARCHITECTURE.md in the same change — the schema doc must never drift from
   the actual migration files.
3. If adding a new RLS policy, state in the PR/commit description which role
   it affects and what it newly permits or restricts — RLS changes are
   security-relevant and must be reviewable at a glance.
4. Write or update the corresponding test (see ARCHITECTURE.md §7) alongside
   any change to booking logic, not as a follow-up.

---

## 5. What an Agent Should Never Do Unprompted

- Never remove or loosen an RLS policy to "fix" a permission error without
  flagging it — a permission error is frequently a sign the policy is
  working as intended, not a bug.
- Never add a new user role beyond `club_lead`, `facility_admin`,
  `super_admin` without the project owner's explicit sign-off (this cascades
  through every RLS policy in the schema).
- Never introduce a new third-party service (email provider, SMS, analytics)
  without checking it against the "zero recurring cost" constraint in
  PRD.md §8.
- Never commit a `.env` file or hard-code a Supabase service role key,
  anon key, or URL directly in source — these belong in environment
  variables only.

---

## 6. Project Context for the Agent

CampusBook is a final-year academic project built to a professional
standard but a deliberately contained scope — the goal is a small number of
features implemented correctly and defensibly, not maximal feature coverage.
When in doubt between "add more" and "make what exists more correct and
well-tested," default to the latter.
