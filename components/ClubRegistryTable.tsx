"use client";

import { useState, type ReactNode } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { updateClubStatus } from "@/lib/clubs/actions";
import { formatClubStatus } from "@/lib/format/labels";

export type ClubStatus = "pending" | "active" | "suspended";

export type ClubRow = {
  id: string;
  name: string;
  status: ClubStatus;
  no_show_count: number;
  created_at: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function StatusBadge({ status }: { status: ClubStatus }) {
  if (status === "pending") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-2.5 w-2.5 shrink-0"
        >
          <circle cx="12" cy="12" r="10" />
        </svg>
        <span>{formatClubStatus(status)}</span>
      </span>
    );
  }

  if (status === "active") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          className="h-3.5 w-3.5 shrink-0"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{formatClubStatus(status)}</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger-100 px-2.5 py-0.5 text-label-md text-danger-700"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        className="h-3.5 w-3.5 shrink-0"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
      <span>{formatClubStatus(status)}</span>
    </span>
  );
}

export function ClubRegistryTable({
  clubs,
  errorBanner,
}: {
  clubs: ClubRow[];
  errorBanner?: ReactNode;
}) {
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredClubs = normalizedQuery
    ? clubs.filter((club) => club.name.toLowerCase().includes(normalizedQuery))
    : clubs;

  const totalCount = clubs.length;
  const pendingCount = clubs.filter((club) => club.status === "pending").length;
  const summaryLabel = `${totalCount} ${totalCount === 1 ? "club" : "clubs"} · ${pendingCount} pending`;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Header row: title + subtitle + desktop search/summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-start justify-between gap-2 sm:block">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-headline-md text-neutral-900">Club Registry</h1>
            <p className="text-body-md text-neutral-600">
              Review registered student organizations and manage booking
              eligibility.
            </p>
          </div>
          <span className="shrink-0 rounded border border-neutral-300 bg-white px-2.5 py-1 text-label-md text-neutral-900 tabular-nums sm:hidden">
            {summaryLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-auto">
            <span
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-neutral-600"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="club-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter clubs..."
              aria-label="Filter clubs"
              className="w-full rounded border border-neutral-300 bg-white py-2 pl-9 pr-3 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700 sm:w-56 sm:py-1.5"
            />
          </div>
          <span className="hidden shrink-0 rounded border border-neutral-300 bg-white px-3 py-1.5 text-label-md text-neutral-900 tabular-nums sm:inline-flex">
            {summaryLabel}
          </span>
        </div>
      </div>

      {errorBanner}

      {/* Desktop Compact Data Table (sm and above) */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-white sm:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-neutral-300 bg-neutral-50">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Club Name
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Status
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Registered On
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-300">
              {filteredClubs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-body-md text-neutral-600"
                  >
                    {clubs.length === 0
                      ? "No student organizations have registered yet."
                      : "No clubs match your filter."}
                  </td>
                </tr>
              ) : (
                filteredClubs.map((club) => {
                  const isActive = club.status === "active";
                  const boundAction = updateClubStatus.bind(
                    null,
                    club.id,
                    isActive ? "suspended" : "active"
                  );

                  return (
                    <tr
                      key={club.id}
                      className="transition-colors duration-100 hover:bg-neutral-50 motion-reduce:transition-none"
                    >
                      <td className="px-4 py-2.5">
                        <span className="text-label-lg text-neutral-900">
                          {club.name}
                        </span>
                        {club.no_show_count > 0 ? (
                          <span className="ml-2 text-label-md text-neutral-600">
                            ({club.no_show_count}{" "}
                            {club.no_show_count === 1 ? "no-show" : "no-shows"})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={club.status} />
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        <span className="text-body-md text-neutral-600">
                          {dateFormatter.format(new Date(club.created_at))}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <form action={boundAction} className="inline-block">
                          {isActive ? (
                            <SubmitButton
                              pendingLabel="Suspending…"
                              className="cursor-pointer rounded-sm border border-danger-700 bg-white px-3 py-1 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                            >
                              Suspend
                            </SubmitButton>
                          ) : (
                            <SubmitButton
                              pendingLabel="Activating…"
                              className="cursor-pointer rounded-sm bg-primary-700 px-3 py-1 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                            >
                              Activate
                            </SubmitButton>
                          )}
                        </form>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Stacked Club Cards (below sm) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {filteredClubs.length === 0 ? (
          <div className="rounded border border-neutral-300 bg-white p-6 text-center text-body-md text-neutral-600">
            {clubs.length === 0
              ? "No student organizations have registered yet."
              : "No clubs match your filter."}
          </div>
        ) : (
          filteredClubs.map((club) => {
            const isActive = club.status === "active";
            const boundAction = updateClubStatus.bind(
              null,
              club.id,
              isActive ? "suspended" : "active"
            );

            return (
              <article
                key={club.id}
                className="flex flex-col gap-3 rounded border border-neutral-300 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-lg text-neutral-900">
                      {club.name}
                    </span>
                    <span className="text-body-md text-neutral-600 tabular-nums">
                      Registered {dateFormatter.format(new Date(club.created_at))}
                    </span>
                    {club.no_show_count > 0 ? (
                      <span className="text-label-md text-neutral-600">
                        {club.no_show_count}{" "}
                        {club.no_show_count === 1 ? "no-show" : "no-shows"}
                      </span>
                    ) : null}
                  </div>
                  <StatusBadge status={club.status} />
                </div>

                <form action={boundAction}>
                  {isActive ? (
                    <SubmitButton
                      pendingLabel="Suspending…"
                      className="w-full cursor-pointer rounded-sm border border-danger-700 bg-white px-3 py-2 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                    >
                      Suspend
                    </SubmitButton>
                  ) : (
                    <SubmitButton
                      pendingLabel="Activating…"
                      className="w-full cursor-pointer rounded-sm bg-primary-700 px-3 py-2 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                    >
                      Activate
                    </SubmitButton>
                  )}
                </form>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
