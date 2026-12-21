import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CancelBookingButton } from "@/components/bookings/CancelBookingButton";
import { VenuePassCard } from "@/components/bookings/VenuePassCard";
import {
  generatePassQrDataUrl,
  getPassReferenceCode,
  getVerificationUrl,
} from "@/lib/bookings/pass";
import { createClient } from "@/lib/supabase/server";
import { formatCampusDateTime, formatCampusTime } from "@/lib/time/campus";

type BookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "no_show";

type JoinedRoom = {
  name: string;
  location: string | null;
  capacity: number;
  amenities: string[];
};

type RawBookingDetail = {
  id: string;
  title: string;
  purpose: string | null;
  expected_attendance: number | null;
  period: string;
  status: BookingStatus;
  decision_reason: string | null;
  created_at: string;
  decided_at: string | null;
  rooms: JoinedRoom | JoinedRoom[] | null;
  clubs: { name: string } | { name: string }[] | null;
};

type AuditRow = {
  id: string;
  action: string;
  note: string | null;
  created_at: string;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function unwrapOne<T>(val: T | T[] | null): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

function parsePgRange(range: string): { startsAt: string; endsAt: string } | null {
  const cleaned = range.trim().replace(/^[\[(]/, "").replace(/[\])]$/, "");
  const parts = cleaned.split(",");
  if (parts.length !== 2) return null;
  const startsAt = parts[0].trim().replace(/^"|"$/g, "");
  const endsAt = parts[1].trim().replace(/^"|"$/g, "");
  return startsAt && endsAt ? { startsAt, endsAt } : null;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<
    BookingStatus,
    { bg: string; icon: string; label: string }
  > = {
    pending: {
      bg: "bg-warning-100 text-warning-700",
      icon: "schedule",
      label: "Pending review",
    },
    approved: {
      bg: "bg-success-100 text-success-700",
      icon: "check_circle",
      label: "Approved",
    },
    rejected: {
      bg: "bg-danger-100 text-danger-700",
      icon: "cancel",
      label: "Rejected",
    },
    cancelled: {
      bg: "bg-neutral-100 text-neutral-600",
      icon: "block",
      label: "Cancelled",
    },
    no_show: {
      bg: "bg-danger-100 text-danger-700",
      icon: "error",
      label: "No-show",
    },
  };
  const s = styles[status];
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-md ${s.bg}`}
    >
      <span
        className="material-symbols-outlined text-[15px]"
        aria-hidden="true"
      >
        {s.icon}
      </span>
      <span>{s.label}</span>
    </span>
  );
}

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!UUID_PATTERN.test(id)) {
    return (
      <section className="flex flex-col items-center gap-3 rounded border border-neutral-300 bg-surface p-8 text-center">
        <h1 className="text-headline-md text-neutral-900">
          Reservation not found
        </h1>
        <p className="max-w-md text-body-md text-neutral-600">
          The requested reservation identifier is invalid or does not exist.
        </p>
        <Link
          href="/dashboard"
          className="mt-2 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded bg-primary-700 px-4 py-2 text-label-lg text-white hover:bg-primary-900"
        >
          Return to dashboard
        </Link>
      </section>
    );
  }

  const [bookingResult, auditResult] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, title, purpose, expected_attendance, period, status, decision_reason, created_at, decided_at, rooms(name, location, capacity, amenities), clubs(name)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("audit_log")
      .select("id, action, note, created_at")
      .eq("booking_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const booking = bookingResult.data as RawBookingDetail | null;
  if (!booking) {
    return (
      <section className="flex flex-col items-center gap-3 rounded border border-neutral-300 bg-surface p-8 text-center">
        <h1 className="text-headline-md text-neutral-900">
          Reservation not found
        </h1>
        <p className="max-w-md text-body-md text-neutral-600">
          This reservation could not be located or you do not have permission to
          view it.
        </p>
        <Link
          href="/dashboard"
          className="mt-2 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded bg-primary-700 px-4 py-2 text-label-lg text-white hover:bg-primary-900"
        >
          Return to dashboard
        </Link>
      </section>
    );
  }

  const room = unwrapOne(booking.rooms);
  const club = unwrapOne(booking.clubs);
  const parsed = parsePgRange(booking.period);
  const auditRows = (auditResult.data as AuditRow[] | null) ?? [];
  const referenceCode = getPassReferenceCode(booking.id);

  let passQrDataUrl: string | null = null;
  if (booking.status === "approved") {
    const reqHeaders = await headers();
    const host = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host");
    const proto = reqHeaders.get("x-forwarded-proto") ?? "http";
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL || (host ? `${proto}://${host}` : undefined);
    const verificationUrl = getVerificationUrl(booking.id, origin);
    passQrDataUrl = await generatePassQrDataUrl(verificationUrl);
  }

  const timeWindowLabel = parsed
    ? `${formatCampusDateTime(parsed.startsAt)} – ${formatCampusTime(parsed.endsAt)}`
    : booking.period;
  const attendanceLabel = booking.expected_attendance
    ? room?.capacity
      ? `${booking.expected_attendance} / ${room.capacity} seats`
      : `${booking.expected_attendance} guests`
    : "—";
  const approvedAtLabel = booking.decided_at
    ? formatCampusDateTime(booking.decided_at)
    : "Confirmed";

  const nowMs = Date.now();
  const cancellable =
    booking.status === "pending" || booking.status === "approved";
  const startsInMs = parsed
    ? new Date(parsed.startsAt).getTime() - nowMs
    : -1;
  const showCancel = cancellable && startsInMs > 0;
  const withinOneHour = startsInMs <= 60 * 60 * 1000;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="print:hidden">
        <Link
          href="/dashboard"
          className="inline-flex cursor-pointer items-center gap-1.5 text-label-lg text-neutral-600 hover:text-primary-700"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to dashboard</span>
        </Link>
      </div>

      {/* Automatic Digital Venue Pass (only for approved bookings) */}
      {booking.status === "approved" && passQrDataUrl ? (
        <VenuePassCard
          bookingId={booking.id}
          referenceCode={referenceCode}
          title={booking.title}
          organizationName={club?.name ?? "Registered Student Organization"}
          venueName={room?.name ?? "Campus Venue"}
          venueLocation={room?.location ?? null}
          timeWindowLabel={timeWindowLabel}
          attendanceLabel={attendanceLabel}
          approvedAtLabel={approvedAtLabel}
          qrDataUrl={passQrDataUrl}
        />
      ) : null}

      {/* Header */}
      <div className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-5 print:hidden sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-label-sm text-neutral-900">
              {referenceCode}
            </span>
            <StatusBadge status={booking.status} />
          </div>
          <h1 className="text-headline-md text-neutral-900">{booking.title}</h1>
          <p className="text-body-md text-neutral-600">
            Submitted by {club?.name ?? "your organization"} on{" "}
            <span className="font-mono text-label-md tabular-nums">
              {formatCampusDateTime(booking.created_at)}
            </span>
          </p>
        </div>

        {showCancel ? (
          <div className="shrink-0">
            <CancelBookingButton
              bookingId={booking.id}
              title={booking.title}
              disabled={withinOneHour}
              disabledReason={
                withinOneHour
                  ? "Starts within one hour. Contact an administrator to cancel."
                  : ""
              }
            />
          </div>
        ) : null}
      </div>

      {/* 2-Column Body: Particulars + Audit Trail */}
      <div className="grid grid-cols-1 gap-5 print:hidden lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-5 sm:p-6 lg:col-span-7">
          <h2 className="border-b border-neutral-300 pb-3 text-title-md text-neutral-900">
            Reservation particulars
          </h2>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-label-sm text-neutral-600">Venue</dt>
              <dd className="text-body-md font-medium text-neutral-900">
                {room?.name ?? "Campus venue"}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">Location</dt>
              <dd className="text-body-md text-neutral-900">
                {room?.location && room.location.trim().length > 0
                  ? room.location
                  : "Campus facility"}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Scheduled Window (Campus Time)
              </dt>
              <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                {parsed
                  ? `${formatCampusDateTime(parsed.startsAt)} – ${formatCampusTime(parsed.endsAt)}`
                  : booking.period}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Expected Attendance
              </dt>
              <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                {booking.expected_attendance ?? "—"}
                {room?.capacity ? ` / ${room.capacity} seats` : ""}
              </dd>
            </div>
          </dl>

          <div className="border-t border-neutral-300 pt-4">
            <dt className="text-label-sm text-neutral-600">
              Event Purpose &amp; Setup Notes
            </dt>
            <dd className="mt-1 text-body-md text-neutral-900">
              {booking.purpose && booking.purpose.trim().length > 0
                ? booking.purpose
                : "No additional notes provided."}
            </dd>
          </div>

          {booking.decision_reason ? (
            <div className="rounded border border-neutral-300 bg-neutral-50 p-4">
              <span className="text-label-md text-neutral-900">
                {booking.status === "rejected"
                  ? "Administrator rejection remark"
                  : "Decision / cancellation note"}
              </span>
              <p className="mt-1 text-body-md text-neutral-600">
                {booking.decision_reason}
              </p>
            </div>
          ) : null}
        </section>

        <section className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-5 sm:p-6 lg:col-span-5">
          <h2 className="border-b border-neutral-300 pb-3 text-title-md text-neutral-900">
            Audit timeline
          </h2>

          {auditRows.length === 0 ? (
            <p className="text-body-md text-neutral-600">
              No audit entries recorded yet.
            </p>
          ) : (
            <ol className="flex flex-col gap-4">
              {auditRows.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col gap-0.5 border-l-2 border-primary-700/40 pl-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-lg capitalize text-neutral-900">
                      {entry.action.replace("_", " ")}
                    </span>
                    <span className="font-mono text-label-sm text-neutral-600 tabular-nums">
                      {formatCampusDateTime(entry.created_at)}
                    </span>
                  </div>
                  {entry.note ? (
                    <p className="text-body-md text-neutral-600">{entry.note}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
