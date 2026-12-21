"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  approveBookingRequest,
  rejectBookingRequest,
} from "@/lib/bookings/admin-actions";

export type AdminBookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "no_show";

export type AdminBookingRow = {
  id: string;
  shortId: string;
  title: string;
  purpose: string | null;
  expectedAttendance: number | null;
  status: AdminBookingStatus;
  decisionReason: string | null;
  createdAt: string;
  startsAt: string | null;
  endsAt: string | null;
  dateWindowLabel: string;
  roomName: string;
  clubName: string;
  clubNoShowCount: number;
};

export type AdminMetrics = {
  totalBookings: number;
  pendingBookings: number;
  approvedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  upcomingApproved: number;
  activeRooms: number;
  totalRooms: number;
  activeClubs: number;
  pendingClubs: number;
};

export type VenueStat = {
  name: string;
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  cancelled: number;
};

type FilterTab = "all" | "pending" | "approved" | "rejected" | "cancelled";

function StatusPill({ status }: { status: AdminBookingStatus }) {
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

export function RequestsQueueClient({
  requests,
  metrics,
  venueBreakdown,
}: {
  requests: AdminBookingRow[];
  metrics: AdminMetrics;
  venueBreakdown: VenueStat[];
}) {
  const [activeTab, setActiveTab] = useState<FilterTab>(
    metrics.pendingBookings > 0 ? "pending" : "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminBookingRow | null>(
    null
  );
  const [rejectReason, setRejectReason] = useState("");
  const [rejectModalError, setRejectModalError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const rejectTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (rejectTarget) {
      rejectTextareaRef.current?.focus();
    }
  }, [rejectTarget]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRequests = requests.filter((row) => {
    const matchesTab = activeTab === "all" || row.status === activeTab;
    if (!matchesTab) return false;
    if (!normalizedQuery) return true;
    return (
      row.title.toLowerCase().includes(normalizedQuery) ||
      row.clubName.toLowerCase().includes(normalizedQuery) ||
      row.roomName.toLowerCase().includes(normalizedQuery) ||
      row.shortId.toLowerCase().includes(normalizedQuery)
    );
  });

  function handleApprove(row: AdminBookingRow) {
    setActionError(null);
    setApprovingId(row.id);
    startTransition(async () => {
      const result = await approveBookingRequest(row.id);
      setApprovingId(null);
      if (!result.ok) {
        setActionError(result.error);
      }
    });
  }

  function handleOpenReject(row: AdminBookingRow) {
    setActionError(null);
    setRejectModalError(null);
    setRejectReason("");
    setRejectTarget(row);
  }

  function handleCloseReject() {
    if (isPending) return;
    setRejectTarget(null);
    setRejectReason("");
    setRejectModalError(null);
  }

  function handleConfirmReject() {
    if (!rejectTarget) return;
    const trimmed = rejectReason.trim();
    if (trimmed.length < 3) {
      setRejectModalError(
        "Enter a brief rejection reason (at least 3 characters)."
      );
      return;
    }

    setRejectModalError(null);
    const targetId = rejectTarget.id;
    startTransition(async () => {
      const result = await rejectBookingRequest(targetId, trimmed);
      if (result.ok) {
        setRejectTarget(null);
        setRejectReason("");
      } else {
        setRejectModalError(result.error);
      }
    });
  }

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: metrics.totalBookings },
    { id: "pending", label: "Pending", count: metrics.pendingBookings },
    { id: "approved", label: "Approved", count: metrics.approvedBookings },
    { id: "rejected", label: "Rejected", count: metrics.rejectedBookings },
    { id: "cancelled", label: "Cancelled", count: metrics.cancelledBookings },
  ];

  const maxVenueTotal = Math.max(
    1,
    ...venueBreakdown.map((venue) => venue.total)
  );

  const pct = (count: number) =>
    metrics.totalBookings > 0
      ? Math.round((count / metrics.totalBookings) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header + Executive Quick Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-headline-md text-neutral-900">
            Administrative Operations &amp; Requests
          </h1>
          <p className="text-body-md text-neutral-600">
            Review student organization venue requests, monitor facility demand,
            and record formal approval decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/clubs"
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
          >
            <span
              className="material-symbols-outlined text-[16px] text-primary-700"
              aria-hidden="true"
            >
              groups
            </span>
            <span>Club Registry</span>
          </Link>
          <Link
            href="/reports"
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
          >
            <span
              className="material-symbols-outlined text-[16px] text-primary-700"
              aria-hidden="true"
            >
              analytics
            </span>
            <span>Usage Reports</span>
          </Link>
        </div>
      </div>

      {/* Pending Organization Registrations Callout */}
      {metrics.pendingClubs > 0 ? (
        <div
          role="status"
          className="flex flex-col items-start justify-between gap-3 rounded border border-warning-700/35 bg-surface px-4 py-3.5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-warning-700"
              aria-hidden="true"
            >
              pending_actions
            </span>
            <p className="text-body-md text-neutral-900">
              <strong className="font-mono">{metrics.pendingClubs}</strong>{" "}
              {metrics.pendingClubs === 1
                ? "student organization registration is"
                : "student organization registrations are"}{" "}
              awaiting credential verification in the Club Registry.
            </p>
          </div>
          <Link
            href="/clubs"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-label-lg text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Review registrations</span>
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Link>
        </div>
      ) : null}

      {/* KPI Metrics Strip */}
      <section
        aria-label="Operations overview"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-2 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-neutral-600">
              Pending review
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-warning-100 text-warning-700">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                schedule
              </span>
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
              {metrics.pendingBookings}
            </span>
            <span className="text-label-md text-neutral-600">
              {metrics.pendingBookings === 1 ? "request" : "requests"}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-neutral-600">
              Approved bookings
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-success-100 text-success-700">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                check_circle
              </span>
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
              {metrics.approvedBookings}
            </span>
            <span className="text-label-md text-neutral-600 tabular-nums">
              {metrics.upcomingApproved} upcoming
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-neutral-600">
              Active venues
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-primary-100 text-primary-700">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                meeting_room
              </span>
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
              {metrics.activeRooms}
            </span>
            <span className="text-label-md text-neutral-600 tabular-nums">
              of {metrics.totalRooms} total
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-neutral-600">
              Organizations
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-neutral-100 text-neutral-600">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                groups
              </span>
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
              {metrics.activeClubs}
            </span>
            <span className="text-label-md text-neutral-600 tabular-nums">
              active · {metrics.pendingClubs} pending
            </span>
          </div>
        </div>
      </section>

      {/* Analytics Charts Row */}
      <section
        aria-label="Booking analytics"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* Status Breakdown Stacked Bar */}
        <div className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-title-md text-neutral-900">
              Request status mix
            </h2>
            <span className="text-label-md text-neutral-600 tabular-nums">
              {metrics.totalBookings} total
            </span>
          </div>

          {metrics.totalBookings === 0 ? (
            <p className="text-body-md text-neutral-600">
              No booking requests have been submitted yet.
            </p>
          ) : (
            <>
              <div
                aria-label="Status distribution bar"
                className="flex h-3 w-full overflow-hidden rounded-full bg-neutral-100"
              >
                {metrics.approvedBookings > 0 ? (
                  <div
                    style={{ width: `${pct(metrics.approvedBookings)}%` }}
                    className="h-full bg-primary-700"
                    title={`Approved: ${metrics.approvedBookings}`}
                  />
                ) : null}
                {metrics.pendingBookings > 0 ? (
                  <div
                    style={{ width: `${pct(metrics.pendingBookings)}%` }}
                    className="h-full bg-warning-700"
                    title={`Pending: ${metrics.pendingBookings}`}
                  />
                ) : null}
                {metrics.rejectedBookings > 0 ? (
                  <div
                    style={{ width: `${pct(metrics.rejectedBookings)}%` }}
                    className="h-full bg-danger-700"
                    title={`Rejected: ${metrics.rejectedBookings}`}
                  />
                ) : null}
                {metrics.cancelledBookings > 0 ? (
                  <div
                    style={{ width: `${pct(metrics.cancelledBookings)}%` }}
                    className="h-full bg-neutral-400"
                    title={`Cancelled: ${metrics.cancelledBookings}`}
                  />
                ) : null}
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-body-md">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary-700" />
                    <span>Approved</span>
                  </dt>
                  <dd className="text-label-md text-neutral-900 tabular-nums">
                    {metrics.approvedBookings} ({pct(metrics.approvedBookings)}%)
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-warning-700" />
                    <span>Pending</span>
                  </dt>
                  <dd className="text-label-md text-neutral-900 tabular-nums">
                    {metrics.pendingBookings} ({pct(metrics.pendingBookings)}%)
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-danger-700" />
                    <span>Rejected</span>
                  </dt>
                  <dd className="text-label-md text-neutral-900 tabular-nums">
                    {metrics.rejectedBookings} ({pct(metrics.rejectedBookings)}%)
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-neutral-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-400" />
                    <span>Cancelled</span>
                  </dt>
                  <dd className="text-label-md text-neutral-900 tabular-nums">
                    {metrics.cancelledBookings} ({pct(metrics.cancelledBookings)}%)
                  </dd>
                </div>
              </dl>
            </>
          )}
        </div>

        {/* Venue Demand Horizontal Bar Chart */}
        <div className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-title-md text-neutral-900">
              Requests by venue
            </h2>
            <span className="text-label-md text-neutral-600">
              Top requested venues
            </span>
          </div>

          {venueBreakdown.length === 0 ? (
            <p className="text-body-md text-neutral-600">
              Venue demand will appear here as student organizations submit
              requests.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {venueBreakdown.map((venue) => {
                const widthPercent = Math.max(
                  8,
                  Math.round((venue.total / maxVenueTotal) * 100)
                );
                const segPct = (count: number) =>
                  venue.total > 0 ? (count / venue.total) * 100 : 0;

                const parts: string[] = [];
                if (venue.approved > 0) parts.push(`${venue.approved} approved`);
                if (venue.pending > 0) parts.push(`${venue.pending} pending`);
                if (venue.rejected > 0) parts.push(`${venue.rejected} rejected`);
                if (venue.cancelled > 0)
                  parts.push(`${venue.cancelled} cancelled`);

                return (
                  <li key={venue.name} className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-body-md">
                      <span className="truncate font-medium text-neutral-900">
                        {venue.name}
                      </span>
                      <span className="shrink-0 font-mono text-label-sm text-neutral-600 tabular-nums">
                        {venue.total} total
                        {parts.length > 0 ? ` (${parts.join(" · ")})` : ""}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className="flex h-full overflow-hidden rounded-full"
                      >
                        {venue.approved > 0 ? (
                          <div
                            style={{ width: `${segPct(venue.approved)}%` }}
                            className="h-full bg-primary-700"
                            title={`Approved: ${venue.approved}`}
                          />
                        ) : null}
                        {venue.pending > 0 ? (
                          <div
                            style={{ width: `${segPct(venue.pending)}%` }}
                            className="h-full bg-warning-700"
                            title={`Pending: ${venue.pending}`}
                          />
                        ) : null}
                        {venue.rejected > 0 ? (
                          <div
                            style={{ width: `${segPct(venue.rejected)}%` }}
                            className="h-full bg-danger-700"
                            title={`Rejected: ${venue.rejected}`}
                          />
                        ) : null}
                        {venue.cancelled > 0 ? (
                          <div
                            style={{ width: `${segPct(venue.cancelled)}%` }}
                            className="h-full bg-neutral-400"
                            title={`Cancelled: ${venue.cancelled}`}
                          />
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Filter Bar: Status Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter requests by status"
          className="inline-flex flex-wrap items-center gap-1 rounded border border-neutral-300 bg-surface p-1"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={
                  selected
                    ? "cursor-pointer rounded-sm bg-primary-700 px-3 py-1.5 text-label-md text-white tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700"
                    : "cursor-pointer rounded-sm px-3 py-1.5 text-label-md text-neutral-600 tabular-nums transition-colors duration-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-700 motion-reduce:transition-none"
                }
              >
                {tab.label} ({tab.count})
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
            id="requests-search"
            name="requests_search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Filter by event, organization, or venue..."
            aria-label="Filter booking requests"
            className="min-h-[40px] w-full rounded border border-neutral-300 bg-surface py-1.5 pl-9 pr-3 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
          />
        </div>
      </div>

      {/* Inline Action Error Banner */}
      <div aria-live="polite">
        {actionError ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded border border-danger-700/25 bg-danger-100 px-4 py-3 text-body-md text-danger-700"
          >
            <div className="flex items-start gap-2.5">
              <span
                className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
                aria-hidden="true"
              >
                error
              </span>
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 cursor-pointer font-medium text-danger-700 underline underline-offset-4 hover:opacity-80"
            >
              Dismiss
            </button>
          </div>
        ) : null}
      </div>

      {/* Desktop Requests Table (sm and above) */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-surface sm:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-neutral-300 bg-neutral-50">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    ID
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Organization &amp; Event
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Venue
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Date &amp; Time
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Status
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Decision
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-300">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-body-md text-neutral-600"
                  >
                    {requests.length === 0
                      ? "No booking requests have been submitted yet."
                      : "No requests match this filter."}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((row) => {
                  const isApproving = isPending && approvingId === row.id;

                  return (
                    <tr
                      key={row.id}
                      className="transition-colors duration-100 hover:bg-neutral-50 motion-reduce:transition-none"
                    >
                      <td className="px-4 py-2.5 tabular-nums">
                        <span className="text-label-md text-neutral-600">
                          {row.shortId}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-label-lg text-neutral-900">
                            {row.clubName}
                          </span>
                          <span
                            className={
                              row.clubNoShowCount > 0 &&
                              row.status === "pending"
                                ? "text-body-md text-warning-700"
                                : "text-body-md text-neutral-600"
                            }
                          >
                            {row.title}
                            {row.expectedAttendance
                              ? ` · ${row.expectedAttendance} attendees`
                              : ""}
                            {row.clubNoShowCount > 0
                              ? ` · ${row.clubNoShowCount} prior ${row.clubNoShowCount === 1 ? "no-show" : "no-shows"}`
                              : ""}
                          </span>
                          {row.decisionReason ? (
                            <span className="text-label-md text-neutral-600">
                              {row.status === "rejected"
                                ? `Reason: ${row.decisionReason}`
                                : row.decisionReason}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-body-md text-neutral-900">
                          {row.roomName}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        <span className="text-body-md text-neutral-900">
                          {row.dateWindowLabel}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusPill status={row.status} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {row.status === "pending" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleApprove(row)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-sm bg-primary-700 px-3 py-1.5 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                            >
                              {isApproving ? (
                                <span
                                  className="material-symbols-outlined text-[14px] animate-spin motion-reduce:animate-none"
                                  aria-hidden="true"
                                >
                                  progress_activity
                                </span>
                              ) : null}
                              <span>
                                {isApproving ? "Approving…" : "Approve"}
                              </span>
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleOpenReject(row)}
                              className="inline-flex cursor-pointer items-center justify-center rounded-sm border border-danger-700 bg-surface px-3 py-1.5 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-label-md text-neutral-600">
                            Logged
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Stacked Request Cards (below sm) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {filteredRequests.length === 0 ? (
          <div className="rounded border border-neutral-300 bg-surface p-6 text-center text-body-md text-neutral-600">
            {requests.length === 0
              ? "No booking requests have been submitted yet."
              : "No requests match this filter."}
          </div>
        ) : (
          filteredRequests.map((row) => {
            const isApproving = isPending && approvingId === row.id;

            return (
              <article
                key={row.id}
                className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-label-md text-neutral-600 tabular-nums">
                      {row.shortId}
                    </span>
                    <span className="text-label-lg text-neutral-900">
                      {row.clubName}
                    </span>
                  </div>
                  <StatusPill status={row.status} />
                </div>

                <div className="flex flex-col gap-0.5">
                  <span
                    className={
                      row.clubNoShowCount > 0 && row.status === "pending"
                        ? "text-body-md text-warning-700"
                        : "text-body-md text-neutral-900"
                    }
                  >
                    {row.title}
                    {row.expectedAttendance
                      ? ` · ${row.expectedAttendance} attendees`
                      : ""}
                  </span>
                  <span className="text-body-md text-neutral-600 tabular-nums">
                    {row.roomName} · {row.dateWindowLabel}
                  </span>
                  {row.decisionReason ? (
                    <span className="text-label-md text-neutral-600">
                      {row.status === "rejected"
                        ? `Reason: ${row.decisionReason}`
                        : row.decisionReason}
                    </span>
                  ) : null}
                </div>

                {row.status === "pending" ? (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleApprove(row)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-sm bg-primary-700 px-3 py-2 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                    >
                      {isApproving ? (
                        <span
                          className="material-symbols-outlined text-[14px] animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        >
                          progress_activity
                        </span>
                      ) : null}
                      <span>{isApproving ? "Approving…" : "Approve"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleOpenReject(row)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-sm border border-danger-700 bg-surface px-3 py-2 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                    >
                      Reject
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>

      {/* Reject Reason Modal */}
      {rejectTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              handleCloseReject();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 px-4 sm:px-6"
        >
          <div className="flex w-full max-w-md flex-col gap-4 rounded border border-neutral-300 bg-surface p-5 shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="reject-modal-title"
                className="text-title-lg text-neutral-900"
              >
                Reject booking request
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                disabled={isPending}
                onClick={handleCloseReject}
                className="cursor-pointer rounded-sm p-1 text-neutral-600 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            <p className="text-body-md text-neutral-600">
              Rejecting{" "}
              <strong className="text-neutral-900">{rejectTarget.title}</strong>{" "}
              ({rejectTarget.clubName}). A reason is required and will be shown
              to the club leader and recorded in the audit log.
            </p>

            {rejectModalError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded border border-danger-700/25 bg-danger-100 px-3 py-2 text-body-md text-danger-700"
              >
                <span
                  className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{rejectModalError}</span>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reject-reason"
                className="text-label-lg text-neutral-900"
              >
                Rejection reason
              </label>
              <textarea
                ref={rejectTextareaRef}
                id="reject-reason"
                rows={3}
                maxLength={500}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="e.g., Scheduled maintenance blackout window after 9:00 PM."
                className="w-full rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={isPending}
                onClick={handleCloseReject}
                className="min-h-[40px] cursor-pointer rounded border border-neutral-300 bg-surface px-4 py-2 text-label-lg text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                aria-busy={isPending || undefined}
                onClick={handleConfirmReject}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded bg-danger-700 px-4 py-2 text-label-lg text-white transition-colors duration-100 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                {isPending ? (
                  <span
                    className="material-symbols-outlined text-[16px] animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  >
                    progress_activity
                  </span>
                ) : null}
                <span>{isPending ? "Rejecting…" : "Confirm rejection"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
