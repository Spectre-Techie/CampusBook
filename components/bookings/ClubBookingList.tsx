"use client";

import Link from "next/link";
import { useState } from "react";
import { CancelBookingButton } from "@/components/bookings/CancelBookingButton";

export type ClubBookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "no_show";

export type ClubBookingListItem = {
  id: string;
  title: string;
  status: ClubBookingStatus;
  decision_reason: string | null;
  room_name: string;
  formattedWindow: string;
  showCancel: boolean;
  withinOneHour: boolean;
};

type FilterTab = "all" | "pending" | "approved" | "rejected" | "cancelled";

function BookingStatusBadge({ status }: { status: ClubBookingStatus }) {
  if (status === "pending") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          schedule
        </span>
        <span>Pending</span>
      </span>
    );
  }

  if (status === "approved") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          check_circle
        </span>
        <span>Approved</span>
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger-100 px-2.5 py-0.5 text-label-md text-danger-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          cancel
        </span>
        <span>Rejected</span>
      </span>
    );
  }

  if (status === "no_show") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger-100 px-2.5 py-0.5 text-label-md text-danger-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          error
        </span>
        <span>No-show</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-label-md text-neutral-600"
    >
      <span
        className="material-symbols-outlined text-[14px]"
        aria-hidden="true"
      >
        block
      </span>
      <span>Cancelled</span>
    </span>
  );
}

export function ClubBookingList({
  bookings,
}: {
  bookings: ClubBookingListItem[];
}) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    approved: bookings.filter((b) => b.status === "approved").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = bookings.filter((row) => {
    if (activeTab !== "all" && row.status !== activeTab) return false;
    if (!normalizedQuery) return true;
    return (
      row.title.toLowerCase().includes(normalizedQuery) ||
      row.room_name.toLowerCase().includes(normalizedQuery)
    );
  });

  const TABS: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "pending", label: "Pending", count: counts.pending },
    { key: "approved", label: "Approved", count: counts.approved },
    { key: "rejected", label: "Rejected", count: counts.rejected },
    { key: "cancelled", label: "Cancelled", count: counts.cancelled },
  ];

  return (
    <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
      <div className="flex flex-col gap-3 border-b border-neutral-300 px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-title-md text-neutral-900">
            Venue reservation history
          </h2>
          <span className="font-mono text-label-md text-neutral-600 tabular-nums">
            {bookings.length} {bookings.length === 1 ? "request" : "requests"}
          </span>
        </div>

        {bookings.length > 0 ? (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter reservation requests by status"
              className="inline-flex flex-wrap gap-1 rounded border border-neutral-300 bg-neutral-50 p-1"
            >
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.key)}
                    className={
                      isSelected
                        ? "cursor-pointer rounded-sm bg-primary-700 px-2.5 py-1 text-label-md text-white tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700"
                        : "cursor-pointer rounded-sm px-2.5 py-1 text-label-md text-neutral-600 tabular-nums transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none"
                    }
                  >
                    {tab.label}{" "}
                    <span className="font-mono opacity-80">({tab.count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <span
                className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-neutral-600"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="club-bookings-search"
                name="club_bookings_search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or venue..."
                aria-label="Search organization booking requests"
                className="w-full rounded border border-neutral-300 bg-neutral-50 py-1.5 pl-9 pr-3 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
              />
            </div>
          </div>
        ) : null}
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 p-6 text-center sm:p-8">
          <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded bg-neutral-100 text-neutral-600">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              event
            </span>
          </span>
          <h3 className="text-title-md text-neutral-900">
            No venue requests submitted yet
          </h3>
          <p className="max-w-md text-body-md text-neutral-600">
            Select New booking request above to review campus venue schedules
            and submit your organization&apos;s first reservation.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-6 text-center text-body-md text-neutral-600 sm:p-8">
          No reservation requests match your current filter.
        </div>
      ) : (
        <ul className="divide-y divide-neutral-300">
          {filtered.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-3 px-4 py-4 transition-colors duration-100 hover:bg-neutral-50/70 motion-reduce:transition-none sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-6"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/bookings/${row.id}`}
                    className="cursor-pointer text-title-md text-neutral-900 hover:text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                  >
                    {row.title}
                  </Link>
                  <BookingStatusBadge status={row.status} />
                </div>
                <p className="text-body-md text-neutral-600">
                  {row.room_name} ·{" "}
                  <span className="font-mono text-label-md text-neutral-600 tabular-nums">
                    {row.formattedWindow}
                  </span>
                </p>
                {row.decision_reason ? (
                  <p className="text-body-md text-neutral-600">
                    {row.status === "rejected"
                      ? `Administrator remark: ${row.decision_reason}`
                      : row.decision_reason}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {row.status === "approved" ? (
                  <Link
                    href={`/bookings/${row.id}#venue-pass`}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded bg-primary-700 px-3 py-1.5 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                  >
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      qr_code_2
                    </span>
                    <span>Venue Pass</span>
                  </Link>
                ) : null}

                <Link
                  href={`/bookings/${row.id}`}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-surface px-3 py-1.5 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    receipt_long
                  </span>
                  <span>Details</span>
                </Link>

                {row.showCancel ? (
                  <CancelBookingButton
                    bookingId={row.id}
                    title={row.title}
                    disabled={row.withinOneHour}
                    disabledReason={
                      row.withinOneHour
                        ? "Starts within one hour. Contact an administrator to cancel."
                        : ""
                    }
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
