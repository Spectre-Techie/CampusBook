import Link from "next/link";
import { redirect } from "next/navigation";
import { CancelBookingButton } from "@/components/bookings/CancelBookingButton";
import { formatClubStatus, formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

type BookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "no_show";

type ClubBookingRow = {
  id: string;
  title: string;
  status: BookingStatus;
  decision_reason: string | null;
  created_at: string;
  room_name: string;
  starts_at: string;
  ends_at: string;
};

const submittedDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const bookingDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

const bookingTimeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Africa/Lagos",
});

function formatBookingWindow(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  return `${bookingDateFormatter.format(start)} · ${bookingTimeFormatter.format(start)}–${bookingTimeFormatter.format(end)}`;
}

function BookingStatusBadge({ status }: { status: BookingStatus }) {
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

export default async function ClubDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { submitted } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, club_id")
    .eq("id", user.id)
    .maybeSingle();

  let club: { name: string; status: string; created_at: string } | null = null;
  if (profile?.club_id) {
    const { data: clubRow } = await supabase
      .from("clubs")
      .select("name, status, created_at")
      .eq("id", profile.club_id)
      .maybeSingle();
    club = clubRow;
  }

  const displayName = profile?.full_name ?? user.email ?? "User";
  const displayRole = formatRole(profile?.role ?? "club_lead");
  const isAdmin =
    profile?.role === "facility_admin" || profile?.role === "super_admin";

  if (!club) {
    if (isAdmin) {
      redirect("/requests");
    }

    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-label-md text-neutral-600 sm:hidden">
            {displayName} · {displayRole}
          </span>
          <h1 className="text-headline-md text-neutral-900">Dashboard</h1>
          <p className="text-body-md text-neutral-600">
            {isAdmin
              ? "Administrative accounts do not have an assigned student organization."
              : "No student organization is currently linked to your profile."}
          </p>
        </div>

        <section className="flex flex-col items-center justify-center gap-3 rounded border border-neutral-300 bg-white p-6 text-center sm:p-8">
          <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded bg-neutral-100 text-neutral-600">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {isAdmin ? "admin_panel_settings" : "group_off"}
            </span>
          </span>
          <h2 className="text-title-md text-neutral-900">
            {isAdmin
              ? "Manage requests from the Admin Queue"
              : "No club assigned"}
          </h2>
          <p className="max-w-md text-body-md text-neutral-600">
            {isAdmin
              ? "Review pending venue reservations, manage campus venues, and activate registered student organizations from the administrative workspace."
              : "Contact a campus administrator if your account should be linked to a registered student organization."}
          </p>
          {isAdmin ? (
            <div className="pt-1">
              <Link
                href="/requests"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                <span>Open Admin Queue</span>
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    );
  }

  if (club.status === "pending") {
    const submittedOn = submittedDateFormatter.format(
      new Date(club.created_at)
    );

    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-neutral-600 sm:hidden">
              {displayName} · {displayRole}
            </span>
            <h1 className="text-headline-md text-neutral-900">{club.name}</h1>
            <p className="text-body-md text-neutral-600">
              Manage your organization&apos;s campus venue reservations.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2.5 text-label-lg text-neutral-600 sm:w-auto"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add
            </span>
            <span>New booking request</span>
          </button>
        </div>

        {/* Prominent Pending Status Banner */}
        <section
          role="status"
          aria-live="polite"
          className="flex flex-col gap-3 rounded border border-warning-700 bg-white p-4 sm:gap-4 sm:p-6"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700">
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <span>{formatClubStatus(club.status)}</span>
              </span>
              <h2 className="text-title-md text-neutral-900">
                Your club registration is awaiting administrator approval
              </h2>
            </div>

            <span className="text-label-md tabular-nums text-neutral-600">
              Submitted {submittedOn}
            </span>
          </div>

          <p className="max-w-prose text-pretty text-body-md text-neutral-600">
            You cannot submit venue booking requests yet. To prevent unauthorized
            reservations, a campus {formatRole("super_admin")} must verify and
            activate your student organization in the Club Registry before
            booking access is enabled.
          </p>
        </section>

        {/* Locked Empty Booking List Context */}
        <section className="flex flex-col items-center justify-center gap-2 rounded border border-neutral-300 bg-white p-6 text-center sm:p-8">
          <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded bg-neutral-100 text-neutral-600">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              lock
            </span>
          </span>
          <h3 className="text-title-md text-neutral-900">
            Booking requests locked until activation
          </h3>
          <p className="max-w-md text-body-md text-neutral-600">
            Once your club status changes to {formatClubStatus("active")}, your
            recent requests and the new booking request workflow will appear
            here.
          </p>
        </section>
      </div>
    );
  }

  if (club.status === "suspended") {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-neutral-600 sm:hidden">
              {displayName} · {displayRole}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-headline-md text-neutral-900">{club.name}</h1>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-danger-100 px-2.5 py-0.5 text-label-md text-danger-700"
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  cancel
                </span>
                <span>{formatClubStatus(club.status)}</span>
              </span>
            </div>
            <p className="text-body-md text-neutral-600">
              Booking access is currently disabled for this organization.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2.5 text-label-lg text-neutral-600 sm:w-auto"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add
            </span>
            <span>New booking request</span>
          </button>
        </div>

        <section
          role="status"
          aria-live="polite"
          className="flex flex-col gap-2 rounded border border-danger-700 bg-white p-4 sm:p-6"
        >
          <h2 className="text-title-md text-neutral-900">
            Club booking privileges are suspended
          </h2>
          <p className="max-w-prose text-pretty text-body-md text-neutral-600">
            New venue booking requests cannot be submitted while your
            organization has {formatClubStatus(club.status)} status. Contact a
            campus {formatRole("super_admin")} for assistance.
          </p>
        </section>
      </div>
    );
  }

  const { data: bookingRows } = profile?.club_id
    ? await supabase
        .from("club_booking_list")
        .select(
          "id, title, status, decision_reason, created_at, room_name, starts_at, ends_at"
        )
        .eq("club_id", profile.club_id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const bookings: ClubBookingRow[] =
    (bookingRows as ClubBookingRow[] | null) ?? [];
  const nowMs = Date.now();

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Page Header + Primary CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-1.5 sm:gap-1">
          <div className="flex items-center justify-between gap-2 sm:hidden">
            <span className="text-label-md text-neutral-600">
              {displayName} · {displayRole}
            </span>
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
              <span>{formatClubStatus(club.status)}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-headline-md text-neutral-900">{club.name}</h1>
            <span
              role="status"
              className="hidden items-center gap-1.5 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700 sm:inline-flex"
            >
              <span
                className="material-symbols-outlined text-[14px]"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>{formatClubStatus(club.status)}</span>
            </span>
          </div>

          <p className="text-body-md text-neutral-600">
            Track your club&apos;s recent venue requests or reserve a new venue.
          </p>
        </div>

        <Link
          href="/bookings/new"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:w-auto"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            add
          </span>
          <span>New booking request</span>
        </Link>
      </div>

      {submitted === "1" ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-4 rounded border border-success-700/25 bg-success-100 px-4 py-3 text-body-md text-success-700"
        >
          <div className="flex items-start gap-2.5">
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              check_circle
            </span>
            <span>
              Your booking request has been submitted and is now pending
              administrator review.
            </span>
          </div>
          <Link
            href="/dashboard"
            className="shrink-0 font-medium text-success-700 underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Dismiss
          </Link>
        </div>
      ) : null}

      {/* Recent Booking Requests Card */}
      <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
        <div className="border-b border-neutral-300 px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 className="text-title-md text-neutral-900">
            Recent booking requests
          </h2>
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
              You have no booking requests yet
            </h3>
            <p className="max-w-md text-body-md text-neutral-600">
              Select New booking request above to check venue availability and
              submit your organization&apos;s first venue reservation.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-300">
            {bookings.map((row) => {
              const cancellable =
                row.status === "pending" || row.status === "approved";
              const startsInMs = new Date(row.starts_at).getTime() - nowMs;
              const showCancel = cancellable && startsInMs > 0;
              const withinOneHour = startsInMs <= 60 * 60 * 1000;

              return (
                <li
                  key={row.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-6"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-title-md text-neutral-900">
                        {row.title}
                      </span>
                      <BookingStatusBadge status={row.status} />
                    </div>
                    <p className="text-body-md text-neutral-600">
                      {row.room_name} ·{" "}
                      <span className="font-mono text-label-md text-neutral-600 tabular-nums">
                        {formatBookingWindow(row.starts_at, row.ends_at)}
                      </span>
                    </p>
                    {row.decision_reason ? (
                      <p className="text-body-md text-neutral-600">
                        {row.status === "rejected"
                          ? `Reason: ${row.decision_reason}`
                          : row.decision_reason}
                      </p>
                    ) : null}
                  </div>

                  {showCancel ? (
                    <div className="shrink-0">
                      <CancelBookingButton
                        bookingId={row.id}
                        title={row.title}
                        disabled={withinOneHour}
                        disabledReason={
                          withinOneHour
                            ? "Starts within one hour. Contact an administrator to cancel."
                            : ""
                        }
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
