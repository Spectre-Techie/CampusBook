---
name: "CampusBook — Institutional Design System"
description: "A structured, high-clarity light-mode design system for CampusBook, balancing approachable public venue discovery for student club leaders with dense, high-efficiency administrative tables."
---

## Overview

CampusBook serves two distinct audiences within a university ecosystem: **student organization leaders** (infrequent, casual users booking a room for an event) and **university facility administrators** (frequent, task-focused users reviewing, approving, and auditing dozens of requests in dense data tables).

The visual direction is **Institutional Modern** — structured, calm, and authoritative without feeling dated or bureaucratic. It relies on crisp 1px borders (`#DDD9D0`), high-contrast slate typography (`#0F172A`), a **Forest Green** (`#166534`) brand anchor, and scannable semantic status indicators rather than decorative gradients or heavy drop shadows.

- **Theme Polarity:** Light mode primary, optimized for long administrative sessions and printed/exported schedules.
- **Dual-Density Support:** Public booking flows use comfortable spacing (`24px`–`32px` section gaps) inside a consistent `1280px` (`max-w-7xl`) container, while internal admin tables tighten to compact row padding (`8px`–`12px`) without changing the underlying type or color tokens.
- **Professional UI Discipline:** Vector icons only (never emojis), `cursor-pointer` on all interactive elements, stable color/border hover states (no layout-shifting scale transforms), and `150ms–200ms` transitions respecting `prefers-reduced-motion`.

## Colors

The palette is anchored by **Forest Green** (`#166534` primary, `#14532D` hover/deep) for institutional trust and campus vitality, paired with a glare-reduced **Warm-Neutral Slate** surface scale (`#F8F7F4` cards, `#F2F0EC` page background, `#DDD9D0` borders, `#475569` muted text, `#0F172A` primary ink). Semantic roles—**Success** (Approved), **Warning** (Pending), and **Error/Danger** (Rejected)—are calibrated for WCAG AA contrast on both warm off-white surfaces and tinted badge containers.

- **Primary:** `#166534` (Forest Green interactive fills) and `#14532D` (hover/deep forest), paired with `#FFFFFF` text (`> 7.1:1` contrast).
- **Neutral / Warm Surface Scale:** Glare-reduced warm-neutral off-white `#F8F7F4` (`surface-container-lowest`) for cards and panels over a `#F2F0EC` (`surface`) page background, stepping through `#EAE7E1` (`surface-variant`) and `#DDD9D0` (`outline-variant` borders) to `#475569` (`on-surface-variant` minimum muted text, `6.86:1` on `#F8F7F4`) and `#0F172A` (`on-surface` primary ink, `16.2:1` on `#F8F7F4`).
- **Semantic Statuses:**
  - **Success (Approved):** `#157E3C` fill / `#DCFCE7` container with `#14532D` ink.
  - **Warning (Pending):** `#B15209` fill / `#FEF3C7` container with `#78350F` ink.
  - **Danger / Error (Rejected):** `#B91C1C` fill / `#FEE2E2` container with `#7F1D1D` ink.
  - **Neutral (Cancelled):** `#EAE7E1` (`surface-variant`) container with `#475569` (`on-surface-variant`) ink.

```yaml
colors:
  neutral-0: "#000000"
  neutral-10: "#0F172A"
  neutral-20: "#1E293B"
  neutral-30: "#334155"
  neutral-40: "#475569"
  neutral-50: "#64748B"
  neutral-60: "#94A3B8"
  neutral-70: "#C8C3B9"
  neutral-80: "#DDD9D0"
  neutral-90: "#EAE7E1"
  neutral-95: "#F4F2EE"
  neutral-99: "#F8F7F4"
  neutral-100: "#FFFFFF"
  light:
    primary: "#166534"
    on-primary: "#FFFFFF"
    primary-container: "#14532D"
    on-primary-container: "#FFFFFF"
    secondary: "#475569"
    on-secondary: "#FFFFFF"
    secondary-container: "#EAE7E1"
    on-secondary-container: "#0F172A"
    tertiary: "#3F6212"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#ECFCCB"
    on-tertiary-container: "#1A2E05"
    error: "#B91C1C"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#7F1D1D"
    success: "#157E3C"
    on-success: "#FFFFFF"
    success-container: "#DCFCE7"
    on-success-container: "#14532D"
    warning: "#B15209"
    on-warning: "#FFFFFF"
    warning-container: "#FEF3C7"
    on-warning-container: "#78350F"
    background: "#F2F0EC"
    on-background: "#0F172A"
    surface: "#F2F0EC"
    surface-dim: "#E2DFD8"
    surface-bright: "#F8F7F4"
    surface-container-lowest: "#F8F7F4"
    surface-container-low: "#F4F2EE"
    surface-container: "#EAE7E1"
    surface-container-high: "#E2DFD8"
    surface-container-highest: "#D5D0C7"
    on-surface: "#0F172A"
    surface-variant: "#EAE7E1"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#DDD9D0"
    inverse-surface: "#0F172A"
    inverse-on-surface: "#F8F7F4"
    inverse-primary: "#86EFAC"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#86EFAC"
    on-primary: "#052E16"
    primary-container: "#166534"
    on-primary-container: "#DCFCE7"
    secondary: "#CBD5E1"
    on-secondary: "#1E293B"
    secondary-container: "#334155"
    on-secondary-container: "#F1F5F9"
    tertiary: "#BEF264"
    on-tertiary: "#1A2E05"
    tertiary-container: "#365314"
    on-tertiary-container: "#ECFCCB"
    error: "#FCA5A5"
    on-error: "#450A0A"
    error-container: "#7F1D1D"
    on-error-container: "#FEE2E2"
    success: "#86EFAC"
    on-success: "#052E16"
    success-container: "#14532D"
    on-success-container: "#DCFCE7"
    warning: "#FCD34D"
    on-warning: "#451A03"
    warning-container: "#78350F"
    on-warning-container: "#FEF3C7"
    background: "#090D0B"
    on-background: "#F1F5F9"
    surface: "#090D0B"
    surface-dim: "#090D0B"
    surface-bright: "#1E2923"
    surface-container-lowest: "#050806"
    surface-container-low: "#111814"
    surface-container: "#161F1A"
    surface-container-high: "#1E2923"
    surface-container-highest: "#27352D"
    on-surface: "#F1F5F9"
    surface-variant: "#1E2923"
    on-surface-variant: "#CBD5E1"
    outline: "#64748B"
    outline-variant: "#334155"
    inverse-surface: "#F1F5F9"
    inverse-on-surface: "#0F172A"
    inverse-primary: "#166534"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

CampusBook uses a three-role **Modern University Editorial** typography system designed for crisp Windows and macOS rendering, clear HCI scanning hierarchy, and institutional authority:

- **Display & Page Headlines (`font-display` — Newsreader):** Optical-size editorial serif used for hero headlines, section headers, and page `<h1>` titles (`display-lg`, `headline-lg`, `headline-md`).
- **UI & Body (`font-sans` — Public Sans):** Civic/institutional sans-serif with sturdy strokes and open apertures used for all card titles, body copy, navigation, forms, badges, and tables (`title-lg`, `title-md`, `body-lg`, `body-md`, `label-lg`, `label-md`, `label-sm`).
- **Scheduling Data (`font-mono` — IBM Plex Mono):** Monospace with `tabular-nums` for time windows, buffer indicators, venue capacities, and KPI counters.
- **Rendering & Legibility Floor:** Native subpixel rendering (no forced `antialiased` thinning on `<body>`), `#3E4C5E` secondary text on `#F2F0EC`/`#F8F7F4` warm surfaces, and a strict `12px` minimum floor (`label-sm` — no `11px` text).

```yaml
typography:
  display-lg:
    fontFamily: "Newsreader"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Newsreader"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Newsreader"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: "Newsreader"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Newsreader"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.015em
  title-lg:
    fontFamily: "Public Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Public Sans"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Public Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "Public Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Public Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Public Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: "Public Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.02em
  data-mono:
    fontFamily: "IBM Plex Mono"
    fontVariantNumeric: tabular-nums
```

## Layout & Spacing

CampusBook uses a **4px base unit** (`4px` micro-step, `8px` standard rhythm). Every padding, gap, and margin is a multiple of `4px`.

- **Public Pages (Club Leaders):** Centered `1200px` max-width container, `24px` page margins, `16px`–`24px` card grid gutters, and `48px` vertical section spacing.
- **Internal Admin Views (Facility Admins):** Fluid full-width workspace with a `240px` fixed sidebar, `16px`–`24px` outer padding, and compact `8px`–`12px` vertical cell padding inside data tables so 12+ booking rows remain visible above the fold.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

CampusBook uses **Low-Contrast Outlines & Tonal Layers** rather than drop shadows:

- **Cards & Panels:** Sit on `surface-container-lowest` (`#F8F7F4`) over a `surface` (`#F2F0EC`) page background, framed by a crisp `1px solid` `outline-variant` (`#DDD9D0`) border with **no drop shadow**.
- **Interactive Hover:** Subtle surface shift to `surface-container-low` (`#F4F2EE`) or border darkening to `outline` (`#64748B`).
- **Modals & Popovers:** The only elements permitted a restrained ambient shadow (`0 12px 32px -4px rgba(11, 28, 48, 0.12)`) paired with a `1px` `outline-variant` border to clearly separate floating layers from dense tables beneath.

## Shapes

Corner radii are restrained and functional, avoiding overly bubbly consumer curves:

- **Cards, Containers & Modals:** `8px` (`DEFAULT`) corner radius.
- **Buttons & Form Inputs:** `8px` (`DEFAULT`) for standard actions; `4px` (`sm`) for compact table action buttons, checkboxes, and dense filter chips.
- **Status Badges (Pending / Approved / Rejected / Cancelled):** `9999px` (`full` pill) so status indicators read immediately as non-interactive state tags, visually distinct from `8px` rectangular action buttons.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, utilitarian, and never decorative. Interactive controls respond immediately (`100ms`), while drawers, dropdowns, and confirmation modals enter with a fast decelerating curve (`200ms`). Data table sorting, filtering, and row selection update instantaneously without artificial stagger animations. All transitions respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Clear, direct, and helpful—like a well-organized university facilities coordinator. Avoids playful slang ("Oops! Something went sideways") and stiff legalese ("Your submission has been logged in the queue").
- **Capitalisation:** Sentence case for all headings, button labels, table headers, and form labels (e.g., "Request a venue", "Booking status", "Approve request").
- **Terminology:** Use **Venue** (not "space" or "facility" interchangeably), **Booking** (not "reservation" or "ticket"), and **Organization** (not "club" in admin tables, though "Student Organization" is clear for both).
- **Button Labels:** Always pair a specific verb with its object: "Submit booking", "Approve request", "Reject request", "Cancel booking". Never use generic "OK" or "Submit".
- **Dates & Times:** Use concise, scannable formats with tabular numerals: `Dec 7, 2026 · 2:00–4:00 PM`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
