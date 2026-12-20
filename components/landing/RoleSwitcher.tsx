"use client";

import { useState } from "react";

type AudienceRole = "club" | "admin";

const ROLE_CARDS: Record<
  AudienceRole,
  { icon: string; title: string; description: string }[]
> = {
  club: [
    {
      icon: "search",
      title: "Self-service venue lookup",
      description:
        "View capacities, AV amenities, and open time windows without visiting the facilities office.",
    },
    {
      icon: "notifications_active",
      title: "Clear status tracking",
      description:
        "Track Pending, Approved, Rejected, and Cancelled states with clear administrator feedback.",
    },
    {
      icon: "event_busy",
      title: "Confirmed cancellation",
      description:
        "Release a venue you no longer need, up to one hour before it starts, so another organization can book it.",
    },
  ],
  admin: [
    {
      icon: "checklist",
      title: "Centralized request queue",
      description:
        "Review all pending requests in a scannable queue with organization history and no-show context.",
    },
    {
      icon: "meeting_room",
      title: "Venue & organization governance",
      description:
        "Activate or suspend student organizations and configure active venues, capacities, and blackout windows.",
    },
    {
      icon: "analytics",
      title: "Complete audit & oversight",
      description:
        "Every approval, rejection, and cancellation is written atomically and attributed in the audit log.",
    },
  ],
};

export function RoleSwitcher() {
  const [role, setRole] = useState<AudienceRole>("club");
  const cards = ROLE_CARDS[role];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="text-headline-md text-neutral-900">
            Designed for both sides of the desk
          </h2>
          <p className="text-body-lg text-neutral-600">
            Switch between views to see how CampusBook serves student leaders
            and facility administrators.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Audience roles"
          className="inline-flex w-full gap-1 rounded border border-neutral-300 bg-surface p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={role === "club"}
            onClick={() => setRole("club")}
            className={
              role === "club"
                ? "min-h-[40px] flex-1 cursor-pointer rounded-sm bg-primary-700 px-2.5 py-2 text-label-md text-white transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none sm:flex-none sm:px-4 sm:text-label-lg"
                : "min-h-[40px] flex-1 cursor-pointer rounded-sm px-2.5 py-2 text-label-md text-neutral-600 transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none sm:flex-none sm:px-4 sm:text-label-lg"
            }
          >
            Student Club Leaders
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === "admin"}
            onClick={() => setRole("admin")}
            className={
              role === "admin"
                ? "min-h-[40px] flex-1 cursor-pointer rounded-sm bg-primary-700 px-2.5 py-2 text-label-md text-white transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none sm:flex-none sm:px-4 sm:text-label-lg"
                : "min-h-[40px] flex-1 cursor-pointer rounded-sm px-2.5 py-2 text-label-md text-neutral-600 transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none sm:flex-none sm:px-4 sm:text-label-lg"
            }
          >
            Facility &amp; Super Admins
          </button>
        </div>
      </div>

      <div
        role="tabpanel"
        className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3"
      >
        {cards.map((card) => (
          <article
            key={card.title}
            className="flex flex-col gap-2.5 rounded border border-neutral-300 bg-surface p-5 sm:p-6"
          >
            <span
              className="material-symbols-outlined text-[22px] text-primary-700"
              aria-hidden="true"
            >
              {card.icon}
            </span>
            <h3 className="text-title-md text-neutral-900">{card.title}</h3>
            <p className="text-body-md text-neutral-600">{card.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
