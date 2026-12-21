import Link from "next/link";
import { getPassReferenceCode } from "@/lib/bookings/pass";
import { createClient } from "@/lib/supabase/server";
import { formatCampusDateTime, formatCampusTime } from "@/lib/time/campus";

type VerifiedPassRow = {
  booking_id: string;
  status: "pending" | "approved" | "rejected" | "cancelled" | "no_show";
  title: string;
  organization_name: string;
  venue_name: string;
  venue_location: string | null;
  venue_capacity: number | null;
  expected_attendance: number | null;
  starts_at: string;
  ends_at: string;
  decided_at: string | null;
  decision_reason: string | null;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function VerifyVenuePassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const verifiedAt = new Date();

  let pass: VerifiedPassRow | null = null;
  let lookupFailed = false;

  if (UUID_PATTERN.test(id)) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.rpc("verify_booking_pass", {
        p_booking_id: id,
      });

      if (error) {
        console.error("[verify_booking_pass]", error.code, error.message);
        lookupFailed = true;
      } else if (Array.isArray(data) && data.length > 0) {
        pass = data[0] as VerifiedPassRow;
      }
    } catch (err) {
      console.error("[verify_booking_pass]", err);
      lookupFailed = true;
    }
  }

  const nowMs = verifiedAt.getTime();
  const startsMs = pass ? new Date(pass.starts_at).getTime() : 0;
  const endsMs = pass ? new Date(pass.ends_at).getTime() : 0;

  let verdict: {
    bannerClass: string;
    icon: string;
    badge: string;
    headline: string;
    detail: string;
  };

  if (lookupFailed) {
    verdict = {
      bannerClass: "border-warning-700/30 bg-warning-100 text-warning-700",
      icon: "warning",
      badge: "VERIFICATION UNAVAILABLE",
      headline: "Could not verify permit right now",
      detail:
        "Please refresh this page in a moment or confirm with Facility Operations.",
    };
  } else if (!pass) {
    verdict = {
      bannerClass: "border-danger-700/30 bg-danger-100 text-danger-700",
      icon: "gpp_bad",
      badge: "INVALID PERMIT",
      headline: "No matching booking record found",
      detail:
        "This QR code does not match an official CampusBook venue reservation.",
    };
  } else if (pass.status === "approved" && nowMs <= endsMs) {
    const inProgress = nowMs >= startsMs && nowMs <= endsMs;
    verdict = {
      bannerClass: "border-success-700/30 bg-success-100 text-success-700",
      icon: "verified_user",
      badge: inProgress ? "VALID · IN PROGRESS NOW" : "VALID VENUE PERMIT",
      headline: "Official reservation confirmed",
      detail: inProgress
        ? "This organization is currently authorized to occupy the venue listed below."
        : "This reservation is approved for the scheduled date and time window below.",
    };
  } else if (pass.status === "approved" && nowMs > endsMs) {
    verdict = {
      bannerClass: "border-neutral-300 bg-neutral-100 text-neutral-900",
      icon: "event_busy",
      badge: "PERMIT EXPIRED",
      headline: "Scheduled time window has ended",
      detail:
        "This booking was approved, but its reserved time window has already passed.",
    };
  } else if (pass.status === "cancelled" || pass.status === "rejected") {
    verdict = {
      bannerClass: "border-danger-700/30 bg-danger-100 text-danger-700",
      icon: "block",
      badge: `PERMIT REVOKED (${pass.status.toUpperCase()})`,
      headline: "This reservation is no longer valid",
      detail:
        pass.status === "cancelled"
          ? "This booking was cancelled and the venue is no longer reserved for this organization."
          : "This booking request was rejected by Facility Administration.",
    };
  } else {
    verdict = {
      bannerClass: "border-warning-700/30 bg-warning-100 text-warning-700",
      icon: "schedule",
      badge: "NOT APPROVED",
      headline: "Reservation is still pending review",
      detail:
        "This request has not been approved yet and does not authorize venue access.",
    };
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
        {/* Institutional Header */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary-700 text-white">
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                event_available
              </span>
            </span>
            <span className="text-title-md text-neutral-900">CampusBook</span>
          </Link>
          <span className="rounded-full border border-neutral-300 bg-surface px-3 py-0.5 text-label-sm text-neutral-600">
            Live Permit Verification
          </span>
        </div>

        {/* Verdict Card */}
        <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
          <div
            role="status"
            className={`flex flex-col gap-1.5 border-b px-5 py-4 sm:px-6 sm:py-5 ${verdict.bannerClass}`}
          >
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[22px]"
                aria-hidden="true"
              >
                {verdict.icon}
              </span>
              <span className="font-mono text-label-md font-semibold tracking-wide">
                {verdict.badge}
              </span>
            </div>
            <h1 className="text-headline-md text-current">
              {verdict.headline}
            </h1>
            <p className="text-body-md opacity-90">{verdict.detail}</p>
          </div>

          {pass ? (
            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 pb-3">
                <div>
                  <span className="text-label-sm text-neutral-600">Event</span>
                  <h2 className="text-title-lg text-neutral-900">
                    {pass.title}
                  </h2>
                </div>
                <span className="rounded bg-neutral-100 px-2.5 py-1 font-mono text-label-md text-neutral-900">
                  {getPassReferenceCode(pass.booking_id)}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <dt className="text-label-sm text-neutral-600">
                    Student Organization
                  </dt>
                  <dd className="text-body-md font-medium text-neutral-900">
                    {pass.organization_name}
                  </dd>
                </div>

                <div>
                  <dt className="text-label-sm text-neutral-600">
                    Venue &amp; Location
                  </dt>
                  <dd className="text-body-md font-medium text-neutral-900">
                    {pass.venue_name}
                    {pass.venue_location ? ` · ${pass.venue_location}` : ""}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-label-sm text-neutral-600">
                    Authorized Time Window (Campus Time)
                  </dt>
                  <dd className="font-mono text-body-md font-medium text-neutral-900 tabular-nums">
                    {formatCampusDateTime(pass.starts_at)} –{" "}
                    {formatCampusTime(pass.ends_at)}
                  </dd>
                </div>

                <div>
                  <dt className="text-label-sm text-neutral-600">
                    Approved Attendance
                  </dt>
                  <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                    {pass.expected_attendance ?? "—"}
                    {pass.venue_capacity ? ` / ${pass.venue_capacity} seats` : ""}
                  </dd>
                </div>

                <div>
                  <dt className="text-label-sm text-neutral-600">
                    Approved On
                  </dt>
                  <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                    {pass.decided_at
                      ? formatCampusDateTime(pass.decided_at)
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3 text-label-sm text-neutral-600 sm:px-6">
            <span>Checked live against CampusBook database</span>
            <span className="font-mono tabular-nums">
              {formatCampusDateTime(verifiedAt)}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
