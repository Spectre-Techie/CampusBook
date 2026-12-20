"use client";

import { useState } from "react";

type PreviewSlotStatus = "available" | "booked" | "blocked";

type PreviewSlot = {
  time: string;
  description: string;
  status: PreviewSlotStatus;
};

type PreviewVenue = {
  id: "science" | "union" | "memorial";
  tabLabel: string;
  meta: string;
  slots: PreviewSlot[];
};

// Static illustrative schedule only — never queries live database records for anonymous visitors.
const ILLUSTRATIVE_VENUES: PreviewVenue[] = [
  {
    id: "science",
    tabLabel: "Science Hall 101",
    meta: "Capacity: 140 · Dual Projector, Podium Mic",
    slots: [
      {
        time: "9:00 – 11:00 AM",
        description: "Blackout (sample)",
        status: "blocked",
      },
      {
        time: "11:15 AM – 1:45 PM",
        description: "Open for student organization requests",
        status: "available",
      },
      {
        time: "2:00 – 4:15 PM",
        description: "Reserved (sample)",
        status: "booked",
      },
      {
        time: "4:30 – 7:00 PM",
        description: "Open for student organization requests",
        status: "available",
      },
    ],
  },
  {
    id: "union",
    tabLabel: "Union 302",
    meta: "Capacity: 48 · Projector, Whiteboard, Movable Chairs",
    slots: [
      {
        time: "10:00 AM – 12:00 PM",
        description: "Open for student organization requests",
        status: "available",
      },
      {
        time: "1:00 – 3:00 PM",
        description: "Open for student organization requests",
        status: "available",
      },
      {
        time: "5:00 – 7:15 PM",
        description: "Reserved (sample)",
        status: "booked",
      },
    ],
  },
  {
    id: "memorial",
    tabLabel: "Memorial Aud.",
    meta: "Capacity: 320 · Stage Audio, 4K Screen, Ramp Access",
    slots: [
      {
        time: "9:00 AM – 1:00 PM",
        description: "Blackout (sample)",
        status: "blocked",
      },
      {
        time: "1:15 – 5:30 PM",
        description: "Open for student organization requests",
        status: "available",
      },
      {
        time: "7:00 – 10:00 PM",
        description: "Blackout (sample)",
        status: "blocked",
      },
    ],
  },
];

function SlotBadge({ status }: { status: PreviewSlotStatus }) {
  if (status === "available") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700">
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          check_circle
        </span>
        <span>Available</span>
      </span>
    );
  }

  if (status === "booked") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700">
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          event_busy
        </span>
        <span>Booked</span>
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-label-md text-neutral-600">
      <span
        className="material-symbols-outlined text-[14px]"
        aria-hidden="true"
      >
        block
      </span>
      <span>Blocked</span>
    </span>
  );
}

export function VenuePreviewCard() {
  const [selectedId, setSelectedId] =
    useState<PreviewVenue["id"]>("science");

  const activeVenue =
    ILLUSTRATIVE_VENUES.find((v) => v.id === selectedId) ??
    ILLUSTRATIVE_VENUES[0];

  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-50 px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-[18px] text-primary-700"
            aria-hidden="true"
          >
            calendar_today
          </span>
          <span className="text-title-md text-neutral-900">
            Venue Availability
          </span>
        </div>
        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-label-sm text-neutral-600">
          Illustrative preview
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Illustrative campus venues"
        className="grid grid-cols-3 border-b border-neutral-300 bg-neutral-50"
      >
        {ILLUSTRATIVE_VENUES.map((venue) => {
          const isSelected = venue.id === activeVenue.id;
          return (
            <button
              key={venue.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(venue.id)}
              className={
                isSelected
                  ? "cursor-pointer border-b-2 border-primary-700 bg-surface px-2 py-2.5 text-center text-label-md text-primary-700 transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 motion-reduce:transition-none sm:px-3"
                  : "cursor-pointer border-b-2 border-transparent px-2 py-2.5 text-center text-label-md text-neutral-600 transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 motion-reduce:transition-none sm:px-3"
              }
            >
              {venue.tabLabel}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3.5 p-4 sm:gap-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-body-md text-neutral-600 tabular-nums">
            {activeVenue.meta}
          </span>
          <span className="font-mono text-label-sm font-medium text-primary-700">
            15m buffer active
          </span>
        </div>

        <ul className="flex flex-col gap-2 sm:gap-2.5">
          {activeVenue.slots.map((slot) => (
            <li
              key={`${activeVenue.id}-${slot.time}`}
              className={
                slot.status === "available"
                  ? "flex items-center justify-between gap-3 rounded border border-neutral-300 bg-surface px-3.5 py-2.5"
                  : "flex items-center justify-between gap-3 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5"
              }
            >
              <div className="flex flex-col">
                <span className="font-mono text-label-lg text-neutral-900 tabular-nums">
                  {slot.time}
                </span>
                <span className="text-body-md text-neutral-600">
                  {slot.description}
                </span>
              </div>
              <SlotBadge status={slot.status} />
            </li>
          ))}
        </ul>

        <p className="border-t border-neutral-300 pt-3 text-label-md text-neutral-600">
          Illustrative sample schedule. Sign in to inspect current campus
          venue availability and submit requests.
        </p>
      </div>
    </div>
  );
}
