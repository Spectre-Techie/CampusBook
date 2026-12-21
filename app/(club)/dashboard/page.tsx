import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ClubBookingList,
  type ClubBookingListItem,
  type ClubBookingStatus,
} from "@/components/bookings/ClubBookingList";
import { formatClubStatus, formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

type ClubBookingRow = {
  id: string;
  title: string;
  status: ClubBookingStatus;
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
    .select("full_name, role, club_id, registration_number, department, phone_number")
    .eq("id", user.id)
    .maybeSingle();

  let club: {
    name: string;
    status: string;
    created_at: string;
    no_show_count: number;
    faculty_or_department: string | null;
    category: string | null;
    description: string | null;
  } | null = null;
  if (profile?.club_id) {
    const { data: clubRow } = await supabase
      .from("clubs")
      .select(
        "name, status, created_at, no_show_count, faculty_or_department, category, description"
      )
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

  const upcomingApproved = bookings
    .filter(
      (b) => b.status === "approved" && new Date(b.starts_at).getTime() > nowMs
    )
    .sort(
      (a, b) =>
        new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    );
  const nextApprovedEvent = upcomingApproved[0] ?? null;
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const approvedTotal = bookings.filter((b) => b.status === "approved").length;

  const listItems: ClubBookingListItem[] = bookings.map((row) => {
    const cancellable = row.status === "pending" || row.status === "approved";
    const startsInMs = new Date(row.starts_at).getTime() - nowMs;
    return {
      id: row.id,
      title: row.title,
      status: row.status,
      decision_reason: row.decision_reason,
      room_name: row.room_name,
      formattedWindow: formatBookingWindow(row.starts_at, row.ends_at),
      showCancel: cancellable && startsInMs > 0,
      withinOneHour: startsInMs <= 60 * 60 * 1000,
    };
  });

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
            Monitor your organization&apos;s venue reservations, review
            administrative decisions, or submit a new booking request.
          </p>
        </div>

        <Link
          href="/bookings/new"
          className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:w-auto"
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
              Your venue booking request has been submitted and is now awaiting
              administrative review.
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

      {/* KPI Summary Strip */}
      <section
        aria-label="Organization reservation metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-neutral-600">
              Upcoming approved
            </span>
            <span
              className="material-symbols-outlined text-[18px] text-success-700"
              aria-hidden="true"
            >
              event_available
            </span>
          </div>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {upcomingApproved.length}
          </span>
          <span className="text-label-sm text-neutral-600">
            {approvedTotal} total approved
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-neutral-600">
              Awaiting review
            </span>
            <span
              className="material-symbols-outlined text-[18px] text-warning-700"
              aria-hidden="true"
            >
              schedule
            </span>
          </div>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {pendingCount}
          </span>
          <span className="text-label-sm text-neutral-600">
            Pending facility decision
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-neutral-600">
              Total submissions
            </span>
            <span
              className="material-symbols-outlined text-[18px] text-primary-700"
              aria-hidden="true"
            >
              description
            </span>
          </div>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {bookings.length}
          </span>
          <span className="text-label-sm text-neutral-600">
            All recorded requests
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-neutral-600">
              Organization standing
            </span>
            <span
              className="material-symbols-outlined text-[18px] text-primary-700"
              aria-hidden="true"
            >
              verified_user
            </span>
          </div>
          <span className="text-title-md text-neutral-900">
            {club.no_show_count === 0 ? "Good standing" : "Notice on file"}
          </span>
          <span className="font-mono text-label-sm text-neutral-600 tabular-nums">
            {club.no_show_count}{" "}
            {club.no_show_count === 1 ? "no-show" : "no-shows"}
          </span>
        </div>
      </section>

      {/* Organization Profile & Next Event / Policy Row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-300 pb-2.5">
            <h2 className="text-title-md text-neutral-900">
              Organization profile
            </h2>
            <span className="font-mono text-label-sm text-neutral-600 tabular-nums">
              Registered {submittedDateFormatter.format(new Date(club.created_at))}
            </span>
          </div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-label-sm text-neutral-600">Category</dt>
              <dd className="text-body-md text-neutral-900">
                {club.category ?? "Student Organization"}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Host Faculty / Department
              </dt>
              <dd className="text-body-md text-neutral-900">
                {club.faculty_or_department ?? "University-wide"}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Registered Lead
              </dt>
              <dd className="text-body-md text-neutral-900">
                {displayName}
                {profile?.registration_number ? (
                  <span className="ml-1.5 font-mono text-label-sm text-neutral-600">
                    ({profile.registration_number})
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Lead Department
              </dt>
              <dd className="text-body-md text-neutral-900">
                {profile?.department ?? "Not specified"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded border border-neutral-300 bg-surface p-4 sm:p-5 lg:col-span-5">
          {nextApprovedEvent ? (
            <>
              <div className="flex flex-col gap-1.5">
                <span className="text-label-md uppercase tracking-wider text-primary-700">
                  Next confirmed event
                </span>
                <Link
                  href={`/bookings/${nextApprovedEvent.id}`}
                  className="text-title-lg text-neutral-900 hover:text-primary-700 hover:underline"
                >
                  {nextApprovedEvent.title}
                </Link>
                <p className="text-body-md text-neutral-600">
                  {nextApprovedEvent.room_name}
                </p>
                <p className="font-mono text-label-md text-neutral-900 tabular-nums">
                  {formatBookingWindow(
                    nextApprovedEvent.starts_at,
                    nextApprovedEvent.ends_at
                  )}
                </p>
              </div>
              <Link
                href={`/bookings/${nextApprovedEvent.id}`}
                className="inline-flex w-fit cursor-pointer items-center gap-1 text-label-lg text-primary-700 hover:underline"
              >
                <span>View reservation receipt</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <span className="text-label-md uppercase tracking-wider text-primary-700">
                Booking rules
              </span>
              <ul className="flex flex-col gap-2 text-body-md text-neutral-600">
                <li className="flex items-start gap-2">
                  <span
                    className="material-symbols-outlined mt-0.5 shrink-0 text-[16px] text-primary-700"
                    aria-hidden="true"
                  >
                    lock_clock
                  </span>
                  <span>
                    Every approved booking includes a 15-minute gap afterward for
                    setup and cleanup.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    className="material-symbols-outlined mt-0.5 shrink-0 text-[16px] text-primary-700"
                    aria-hidden="true"
                  >
                    event_busy
                  </span>
                  <span>
                    You can cancel a booking online up to 1 hour before it
                    starts.
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Filterable Reservation History */}
      <ClubBookingList bookings={listItems} />
    </div>
  );
}
