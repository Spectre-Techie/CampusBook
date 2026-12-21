"use client";

import Link from "next/link";

type VenuePassCardProps = {
  bookingId: string;
  referenceCode: string;
  title: string;
  organizationName: string;
  venueName: string;
  venueLocation: string | null;
  timeWindowLabel: string;
  attendanceLabel: string;
  approvedAtLabel: string;
  qrDataUrl: string;
};

export function VenuePassCard({
  bookingId,
  referenceCode,
  title,
  organizationName,
  venueName,
  venueLocation,
  timeWindowLabel,
  attendanceLabel,
  approvedAtLabel,
  qrDataUrl,
}: VenuePassCardProps) {
  return (
    <section
      id="venue-pass"
      aria-label="Official Digital Venue Pass"
      className="venue-pass-printable overflow-hidden rounded border border-neutral-300 bg-surface"
    >
      {/* Forest Green Header Band */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-primary-700 px-5 py-4 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary-900 text-white">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              verified_user
            </span>
          </span>
          <div className="flex flex-col">
            <span className="text-label-sm uppercase tracking-wider text-primary-100">
              Official Venue Booking Permit
            </span>
            <span className="text-title-md text-white">
              CampusBook Facility Access Pass
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-success-100 px-3 py-0.5 font-mono text-label-sm font-semibold text-primary-900">
            APPROVED
          </span>
          <span className="rounded bg-primary-900 px-2.5 py-0.5 font-mono text-label-md text-white">
            {referenceCode}
          </span>
        </div>
      </div>

      {/* Main Pass Body + Dashed QR Stub */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-col gap-1">
            <span className="text-label-sm uppercase tracking-wider text-primary-700">
              Authorized Event
            </span>
            <h2 className="font-display text-headline-md text-neutral-900">
              {title}
            </h2>
            <p className="text-body-md text-neutral-600">{organizationName}</p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-neutral-300 pt-4 sm:grid-cols-2">
            <div>
              <dt className="text-label-sm text-neutral-600">
                Venue &amp; Location
              </dt>
              <dd className="text-body-md font-semibold text-neutral-900">
                {venueName}
                {venueLocation ? ` · ${venueLocation}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Authorized Time (Campus Time)
              </dt>
              <dd className="font-mono text-body-md font-semibold text-primary-700 tabular-nums">
                {timeWindowLabel}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">
                Approved Attendance
              </dt>
              <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                {attendanceLabel}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-neutral-600">Approved On</dt>
              <dd className="font-mono text-body-md text-neutral-900 tabular-nums">
                {approvedAtLabel}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right QR Verification Stub */}
        <div className="flex flex-col items-center justify-center gap-3 border-t border-dashed border-neutral-300 bg-neutral-50 p-5 text-center sm:p-6 lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="rounded border border-neutral-300 bg-white p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`Verification QR code for ${referenceCode}`}
              width={168}
              height={168}
              className="h-[168px] w-[168px]"
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-label-lg text-neutral-900">
              Scan to verify live status
            </span>
            <span className="text-label-sm text-neutral-600">
              Campus security can scan this QR code with any phone camera to
              confirm approval.
            </span>
          </div>
        </div>
      </div>

      {/* Action Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-300 bg-neutral-50 px-5 py-3.5 print:hidden sm:px-6">
        <p className="text-label-sm text-neutral-600">
          Present this pass to venue staff or campus security upon arrival.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/bookings/${bookingId}/pass`}
            download={`CampusBook-Pass-${referenceCode}.png`}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded bg-primary-700 px-3.5 py-2 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              download
            </span>
            <span>Download PNG Pass</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              print
            </span>
            <span>Print / Save PDF</span>
          </button>

          <Link
            href={`/verify/${bookingId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-md text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              qr_code_scanner
            </span>
            <span>Preview verification</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
