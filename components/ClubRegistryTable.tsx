"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { updateClubStatus } from "@/lib/clubs/actions";
import { formatClubStatus } from "@/lib/format/labels";

export type ClubStatus = "pending" | "active" | "suspended";

export type ClubLeadInfo = {
  fullName: string;
  registrationNumber: string | null;
  department: string | null;
  phoneNumber: string | null;
};

export type ClubRow = {
  id: string;
  name: string;
  status: ClubStatus;
  no_show_count: number;
  created_at: string;
  faculty_or_department: string | null;
  category: string | null;
  description: string | null;
  lead: ClubLeadInfo | null;
};

type FilterTab = "all" | ClubStatus;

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
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          schedule
        </span>
        <span>{formatClubStatus(status)}</span>
      </span>
    );
  }

  if (status === "active") {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          check_circle
        </span>
        <span>{formatClubStatus(status)}</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-danger-100 px-2.5 py-0.5 text-label-md text-danger-700"
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        block
      </span>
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
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [inspectedClubId, setInspectedClubId] = useState<string | null>(null);

  const inspectedClub = inspectedClubId
    ? clubs.find((c) => c.id === inspectedClubId) ?? null
    : null;

  useEffect(() => {
    if (!inspectedClub) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setInspectedClubId(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inspectedClub]);

  const counts = {
    all: clubs.length,
    pending: clubs.filter((c) => c.status === "pending").length,
    active: clubs.filter((c) => c.status === "active").length,
    suspended: clubs.filter((c) => c.status === "suspended").length,
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredClubs = clubs.filter((club) => {
    if (activeTab !== "all" && club.status !== activeTab) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      club.name.toLowerCase().includes(normalizedQuery) ||
      (club.category ?? "").toLowerCase().includes(normalizedQuery) ||
      (club.faculty_or_department ?? "").toLowerCase().includes(normalizedQuery) ||
      (club.lead?.fullName ?? "").toLowerCase().includes(normalizedQuery) ||
      (club.lead?.registrationNumber ?? "").toLowerCase().includes(normalizedQuery) ||
      (club.lead?.department ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

  const summaryLabel = `${counts.all} ${counts.all === 1 ? "organization" : "organizations"} · ${counts.pending} pending`;

  const TABS: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "pending", label: "Pending", count: counts.pending },
    { key: "active", label: "Active", count: counts.active },
    { key: "suspended", label: "Suspended", count: counts.suspended },
  ];

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-headline-md text-neutral-900">Club Registry</h1>
          <p className="text-body-md text-neutral-600">
            Verify student organization registrations, inspect leader
            credentials, and manage venue booking eligibility.
          </p>
        </div>

        <span className="w-fit shrink-0 rounded border border-neutral-300 bg-surface px-3 py-1.5 font-mono text-label-md text-neutral-900 tabular-nums">
          {summaryLabel}
        </span>
      </div>

      {errorBanner}

      {/* Filter Tabs + Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter organizations by status"
          className="inline-flex flex-wrap gap-1 rounded border border-neutral-300 bg-surface p-1"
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
                    ? "cursor-pointer rounded-sm bg-primary-700 px-3 py-1.5 text-label-md text-white tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700"
                    : "cursor-pointer rounded-sm px-3 py-1.5 text-label-md text-neutral-600 tabular-nums transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none"
                }
              >
                {tab.label}{" "}
                <span className="font-mono opacity-80">({tab.count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <span
            className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-neutral-600"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="club-search"
            name="club_search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search organization, lead, reg no..."
            aria-label="Search registered organizations"
            className="w-full rounded border border-neutral-300 bg-surface py-2 pl-9 pr-3 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
          />
        </div>
      </div>

      {/* Desktop Compact Data Table (sm and above) */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-surface sm:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-neutral-300 bg-neutral-50">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Organization
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Student Leader
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Status
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Registered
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
                    colSpan={5}
                    className="px-4 py-8 text-center text-body-md text-neutral-600"
                  >
                    {clubs.length === 0
                      ? "No student organizations have registered yet."
                      : "No organizations match the current filter."}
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
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-label-lg text-neutral-900">
                              {club.name}
                            </span>
                            {club.no_show_count > 0 ? (
                              <span className="text-label-sm text-warning-700">
                                ({club.no_show_count}{" "}
                                {club.no_show_count === 1
                                  ? "no-show"
                                  : "no-shows"}
                                )
                              </span>
                            ) : null}
                          </div>
                          <span className="text-label-md text-neutral-600">
                            {[club.category, club.faculty_or_department]
                              .filter(Boolean)
                              .join(" · ") || "Registration details pending"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {club.lead ? (
                          <div className="flex flex-col">
                            <span className="text-body-md text-neutral-900">
                              {club.lead.fullName}
                            </span>
                            <span className="font-mono text-label-sm text-neutral-600">
                              {club.lead.registrationNumber ?? "Reg. no. not on file"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-body-md text-neutral-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={club.status} />
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <span className="text-body-md text-neutral-600">
                          {dateFormatter.format(new Date(club.created_at))}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectedClubId(club.id)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm border border-neutral-300 bg-surface px-2.5 py-1 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                          >
                            <span
                              className="material-symbols-outlined text-[15px]"
                              aria-hidden="true"
                            >
                              visibility
                            </span>
                            <span>Review</span>
                          </button>
                          <form action={boundAction} className="inline-block">
                            {isActive ? (
                              <SubmitButton
                                pendingLabel="Suspending…"
                                className="min-h-[34px] cursor-pointer rounded-sm border border-danger-700 bg-surface px-3 py-1 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                              >
                                Suspend
                              </SubmitButton>
                            ) : (
                              <SubmitButton
                                pendingLabel="Activating…"
                                className="min-h-[34px] cursor-pointer rounded-sm bg-primary-700 px-3 py-1 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                              >
                                Activate
                              </SubmitButton>
                            )}
                          </form>
                        </div>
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
          <div className="rounded border border-neutral-300 bg-surface p-6 text-center text-body-md text-neutral-600">
            {clubs.length === 0
              ? "No student organizations have registered yet."
              : "No organizations match the current filter."}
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
                className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-lg text-neutral-900">
                      {club.name}
                    </span>
                    <span className="text-label-md text-neutral-600">
                      {[club.category, club.faculty_or_department]
                        .filter(Boolean)
                        .join(" · ") ||
                        `Registered ${dateFormatter.format(new Date(club.created_at))}`}
                    </span>
                  </div>
                  <StatusBadge status={club.status} />
                </div>

                {club.lead ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-label-md text-neutral-600">
                    <span className="text-neutral-900">{club.lead.fullName}</span>
                    {club.lead.registrationNumber ? (
                      <span className="font-mono">
                        · {club.lead.registrationNumber}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectedClubId(club.id)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded border border-neutral-300 bg-surface px-3 py-2 text-label-lg text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                  >
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      visibility
                    </span>
                    <span>Review</span>
                  </button>

                  <form action={boundAction} className="w-full">
                    {isActive ? (
                      <SubmitButton
                        pendingLabel="Suspending…"
                        className="min-h-[40px] w-full cursor-pointer rounded border border-danger-700 bg-surface px-3 py-2 text-label-lg text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                      >
                        Suspend
                      </SubmitButton>
                    ) : (
                      <SubmitButton
                        pendingLabel="Activating…"
                        className="min-h-[40px] w-full cursor-pointer rounded bg-primary-700 px-3 py-2 text-label-lg text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                      >
                        Activate
                      </SubmitButton>
                    )}
                  </form>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Registration Dossier Inspection Drawer */}
      {inspectedClub ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="club-dossier-title"
          className="fixed inset-0 z-50 flex justify-end bg-neutral-900/40"
          onClick={() => setInspectedClubId(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-neutral-300 bg-surface p-5 sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 border-b border-neutral-300 pb-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={inspectedClub.status} />
                    <span className="font-mono text-label-sm text-neutral-600 tabular-nums">
                      Registered{" "}
                      {dateFormatter.format(new Date(inspectedClub.created_at))}
                    </span>
                  </div>
                  <h2
                    id="club-dossier-title"
                    className="text-headline-md text-neutral-900"
                  >
                    {inspectedClub.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedClubId(null)}
                  aria-label="Close registration dossier"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface text-neutral-600 transition-colors duration-100 hover:bg-neutral-50 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    close
                  </span>
                </button>
              </div>

              {/* Section 1: Organization Profile */}
              <section className="flex flex-col gap-3 rounded border border-neutral-300 bg-neutral-50 p-4">
                <h3 className="text-label-md uppercase tracking-wider text-primary-700">
                  Organization Profile
                </h3>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-label-sm text-neutral-600">Category</dt>
                    <dd className="text-body-md text-neutral-900">
                      {inspectedClub.category ?? "Not provided"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-sm text-neutral-600">
                      Host Faculty / Department
                    </dt>
                    <dd className="text-body-md text-neutral-900">
                      {inspectedClub.faculty_or_department ?? "Not provided"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-sm text-neutral-600">
                      Attendance Record
                    </dt>
                    <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                      {inspectedClub.no_show_count}{" "}
                      {inspectedClub.no_show_count === 1
                        ? "no-show"
                        : "no-shows"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-label-sm text-neutral-600">Status</dt>
                    <dd className="text-body-md text-neutral-900">
                      {formatClubStatus(inspectedClub.status)}
                    </dd>
                  </div>
                </dl>
                <div className="border-t border-neutral-300 pt-3">
                  <dt className="text-label-sm text-neutral-600">
                    Organization Purpose
                  </dt>
                  <dd className="mt-0.5 text-body-md text-neutral-900">
                    {inspectedClub.description ??
                      "No organization description was submitted with this registration."}
                  </dd>
                </div>
              </section>

              {/* Section 2: Student Leader Credentials */}
              <section className="flex flex-col gap-3 rounded border border-neutral-300 bg-neutral-50 p-4">
                <h3 className="text-label-md uppercase tracking-wider text-primary-700">
                  Student Leader Credentials
                </h3>
                {inspectedClub.lead ? (
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <dt className="text-label-sm text-neutral-600">
                        Full Name
                      </dt>
                      <dd className="text-body-md text-neutral-900">
                        {inspectedClub.lead.fullName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-neutral-600">
                        Registration Number
                      </dt>
                      <dd className="font-mono text-body-md text-neutral-900">
                        {inspectedClub.lead.registrationNumber ?? "Not provided"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-neutral-600">
                        Academic Department
                      </dt>
                      <dd className="text-body-md text-neutral-900">
                        {inspectedClub.lead.department ?? "Not provided"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-neutral-600">
                        Contact Phone
                      </dt>
                      <dd className="font-mono text-body-md text-neutral-900">
                        {inspectedClub.lead.phoneNumber ?? "Not provided"}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-body-md text-neutral-600">
                    No student leader profile is currently linked to this
                    organization.
                  </p>
                )}
              </section>
            </div>

            {/* Drawer Footer Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-neutral-300 pt-4">
              <button
                type="button"
                onClick={() => setInspectedClubId(null)}
                className="min-h-[40px] cursor-pointer rounded border border-neutral-300 bg-surface px-4 py-2 text-label-lg text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Close
              </button>
              <form
                action={updateClubStatus.bind(
                  null,
                  inspectedClub.id,
                  inspectedClub.status === "active" ? "suspended" : "active"
                )}
              >
                {inspectedClub.status === "active" ? (
                  <SubmitButton
                    pendingLabel="Suspending…"
                    className="min-h-[40px] cursor-pointer rounded border border-danger-700 bg-surface px-4 py-2 text-label-lg text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                  >
                    Suspend organization
                  </SubmitButton>
                ) : (
                  <SubmitButton
                    pendingLabel="Activating…"
                    className="min-h-[40px] cursor-pointer rounded bg-primary-700 px-4 py-2 text-label-lg text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                  >
                    Approve &amp; activate
                  </SubmitButton>
                )}
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
