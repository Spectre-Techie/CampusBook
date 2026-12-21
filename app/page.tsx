import Link from "next/link";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { RoleSwitcher } from "@/components/landing/RoleSwitcher";
import { VenuePreviewCard } from "@/components/landing/VenuePreviewCard";

const CAPABILITIES = [
  {
    icon: "calendar_month",
    title: "Inspect venue availability",
    description:
      "Review active campus auditoriums, lecture halls, and seminar venues with clear conflict and blackout visibility prior to planning.",
  },
  {
    icon: "edit_document",
    title: "Submit structured booking requests",
    description:
      "Select a venue, date, time window, and expected attendance. Scheduling overlaps and 15-minute transition buffers are verified automatically.",
  },
  {
    icon: "verified",
    title: "Receive documented approval decisions",
    description:
      "Track every submission from Pending to Approved or Rejected with administrator remarks and an immutable audit record.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "Step 1",
    number: "1",
    icon: "how_to_reg",
    title: "Register & verify your organization",
    description:
      "Student organization leaders submit their institutional credentials for registration. A Super Administrator reviews the submission in the Club Registry before activating booking privileges.",
  },
  {
    step: "Step 2",
    number: "2",
    icon: "event_note",
    title: "Review schedules & submit request",
    description:
      "Inspect open windows on the venue schedule, enter event particulars and expected attendance, and submit with automated conflict validation.",
  },
  {
    step: "Step 3",
    number: "3",
    icon: "fact_check",
    title: "Administrative review & status tracking",
    description:
      "Facility administrators approve or reject requests with a documented reason. Database exclusion locks guarantee only one reservation can hold an overlapping window.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <LandingHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-20 sm:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Value Proposition & CTAs */}
            <div className="flex flex-col items-center gap-6 text-center lg:col-span-7 lg:items-start lg:text-left">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 bg-surface px-3 py-1">
                <span
                  className="material-symbols-outlined text-[16px] text-primary-700"
                  aria-hidden="true"
                >
                  domain_verification
                </span>
                <span className="text-label-md text-neutral-600">
                  University Co-Curricular Venue System
                </span>
              </div>

              <h1 className="text-balance text-display-lg-mobile text-neutral-900 sm:text-display-lg">
                Conflict-free venue booking for student organizations
              </h1>

              <p className="max-w-prose text-pretty text-body-lg text-neutral-600">
                CampusBook replaces paper forms, informal messages, and
                double-booked venues with up-to-date availability schedules,
                database-enforced scheduling buffers, and transparent
                administrator approvals.
              </p>

              <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-5 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:w-auto"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    login
                  </span>
                  <span>Sign in</span>
                </Link>

                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded border border-neutral-300 bg-surface px-5 py-2.5 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:w-auto"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    group_add
                  </span>
                  <span>Register your club</span>
                </Link>
              </div>

              {/* Institutional Trust Strip */}
              <div className="grid w-full grid-cols-1 gap-3 border-t border-neutral-300 pt-4 text-left sm:grid-cols-3 sm:gap-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined shrink-0 text-[18px] text-primary-700"
                    aria-hidden="true"
                  >
                    lock_clock
                  </span>
                  <span className="text-label-md text-neutral-600">
                    15-min transition buffer
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined shrink-0 text-[18px] text-primary-700"
                    aria-hidden="true"
                  >
                    shield_lock
                  </span>
                  <span className="text-label-md text-neutral-600">
                    Zero double-booking lock
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined shrink-0 text-[18px] text-primary-700"
                    aria-hidden="true"
                  >
                    history
                  </span>
                  <span className="text-label-md text-neutral-600">
                    Timestamped audit trail
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Static Illustrative Venue Availability Preview */}
            <div className="lg:col-span-5">
              <VenuePreviewCard />
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section
          id="capabilities"
          className="border-t border-neutral-300 bg-surface"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:gap-10 sm:px-6 sm:py-16">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-headline-md text-neutral-900">
                Structured for accountable campus scheduling
              </h2>
              <p className="text-body-lg text-neutral-600">
                Every rule is enforced at the database layer so student
                organizations and facility staff share one reliable source of
                truth.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 md:grid-cols-3">
              {CAPABILITIES.map((item) => (
                <article
                  key={item.title}
                  className="flex h-full flex-col gap-3 rounded border border-neutral-300 bg-neutral-50 p-5 sm:p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-success-100 text-success-700">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  </span>
                  <h3 className="text-title-md text-neutral-900">
                    {item.title}
                  </h3>
                  <p className="text-pretty text-body-md text-neutral-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="steps"
          className="border-t border-neutral-300 bg-neutral-50"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:gap-10 sm:px-6 sm:py-16">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="text-headline-md text-neutral-900">
                How booking works from sign-up to confirmation
              </h2>
              <p className="text-body-lg text-neutral-600">
                Three structured stages ensure only verified student
                organizations can reserve campus facilities.
              </p>
            </div>

            <ol className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-label-md uppercase tracking-wider text-primary-700">
                      {item.step}
                    </span>
                    <span
                      className="material-symbols-outlined text-[20px] text-primary-700"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  </div>
                  <h3 className="text-title-lg text-neutral-900">
                    {item.title}
                  </h3>
                  <p className="text-pretty text-body-md text-neutral-600">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Audience Role Switcher */}
        <section
          id="roles"
          className="border-t border-neutral-300 bg-neutral-50"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <RoleSwitcher />
          </div>
        </section>

        {/* Bottom Call-to-Action Band */}
        <section className="border-t border-neutral-300 bg-primary-700 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6 sm:py-14">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-headline-md text-white">
                Ready to schedule an official campus venue?
              </h2>
              <p className="text-body-lg text-primary-100">
                Sign in to your organization dashboard or register your club for
                administrator verification.
              </p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
              <Link
                href="/register"
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded bg-surface px-5 py-2.5 text-label-lg text-primary-700 transition-colors duration-100 ease-out hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none sm:flex-none"
              >
                Register your club
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded border border-white/70 px-5 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none sm:flex-none"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-neutral-300 bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-4">
          <div className="flex flex-col gap-3 md:col-span-2">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-primary-700 text-white">
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  event_available
                </span>
              </span>
              <span className="text-title-md text-neutral-900">CampusBook</span>
            </div>
            <p className="max-w-sm text-body-md text-neutral-600">
              Centralized venue reservation and facility oversight for
              university student organizations.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-label-md uppercase tracking-wider text-neutral-900">
              Platform
            </span>
            <a
              href="#capabilities"
              className="w-fit cursor-pointer text-body-md text-neutral-600 hover:text-primary-700"
            >
              Capabilities
            </a>
            <a
              href="#steps"
              className="w-fit cursor-pointer text-body-md text-neutral-600 hover:text-primary-700"
            >
              How it works
            </a>
            <a
              href="#roles"
              className="w-fit cursor-pointer text-body-md text-neutral-600 hover:text-primary-700"
            >
              Who it serves
            </a>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-label-md uppercase tracking-wider text-neutral-900">
              Get Started
            </span>
            <Link
              href="/login"
              className="w-fit cursor-pointer text-body-md text-neutral-600 hover:text-primary-700"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="w-fit cursor-pointer text-body-md text-neutral-600 hover:text-primary-700"
            >
              Register your club
            </Link>
          </div>
        </div>

        <div className="border-t border-neutral-300">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <span className="text-label-md text-neutral-600">
              CampusBook · University Facility Operations
            </span>
            <span className="text-label-md text-neutral-600">
              15-minute buffer &amp; conflict lock enforced
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
