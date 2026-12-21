"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import {
  createBookingRequest,
  type BookingFormState,
} from "@/lib/bookings/actions";
import { mapBusyRows } from "@/lib/bookings/availability";
import {
  BUFFER_MINUTES,
  hasConflict,
  isWithinCancelLock,
  validateWindow,
  type BusyPeriod,
} from "@/lib/bookings/rules";
import { createClient } from "@/lib/supabase/client";
import {
  campusInstant,
  formatCampusDateTime,
  formatCampusTime,
} from "@/lib/time/campus";

export type BookingRoom = {
  id: string;
  name: string;
  location: string | null;
  capacity: number;
  amenities: string[];
};

type BookingRequestFormProps = {
  rooms: BookingRoom[];
  today: string;
};

type AvailabilityState = {
  key: string;
  busy: BusyPeriod[];
  error: string | null;
};

const INITIAL_FORM_STATE: BookingFormState = { error: null };

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} ${hrs === 1 ? "hr" : "hrs"}`;
  return `${hrs} ${hrs === 1 ? "hr" : "hrs"} ${mins} min`;
}

export function BookingRequestForm({ rooms, today }: BookingRequestFormProps) {
  const [roomId, setRoomId] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [clock] = useState<Date>(() => new Date());

  const queryKey = roomId && date ? `${roomId}:${date}` : "";
  const [availability, setAvailability] = useState<AvailabilityState>({
    key: "",
    busy: [],
    error: null,
  });

  const [state, formAction] = useActionState(
    createBookingRequest,
    INITIAL_FORM_STATE
  );

  useEffect(() => {
    if (!roomId || !date) return;

    let cancelled = false;
    const supabase = createClient();

    supabase
      .rpc("room_busy_periods", { p_room_id: roomId, p_day: date })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error("[room_busy_periods]", error.code, error.message);
          setAvailability({
            key: `${roomId}:${date}`,
            busy: [],
            error:
              "Live schedule could not be loaded right now. You can still submit your request and the server will verify availability.",
          });
          return;
        }
        setAvailability({
          key: `${roomId}:${date}`,
          busy: mapBusyRows(
            (data as
              | {
                  starts_at: string;
                  buffer_end: string;
                  source: string;
                  label: string | null;
                }[]
              | null) ?? []
          ),
          error: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [roomId, date]);

  const selectedRoom = rooms.find((room) => room.id === roomId) ?? null;
  const hasVenueAndDate = Boolean(roomId && date);
  const hasCompleteWindow = Boolean(date && startTime && endTime);
  const isLoadingAvailability =
    Boolean(queryKey) && availability.key !== queryKey;
  const busy = availability.key === queryKey ? availability.busy : [];
  const availabilityError =
    availability.key === queryKey ? availability.error : null;

  const start = hasCompleteWindow ? campusInstant(date, startTime) : null;
  const end = hasCompleteWindow ? campusInstant(date, endTime) : null;
  const windowError =
    start && end ? validateWindow(start, end, clock) : null;
  const conflict =
    Boolean(start && end) &&
    !windowError &&
    hasConflict(start!, end!, busy);
  const withinCancelLock =
    Boolean(start) && !windowError && isWithinCancelLock(start!, clock);
  const durationMinutes =
    start && end && !windowError
      ? (end.getTime() - start.getTime()) / 60_000
      : null;
  const bufferEnd =
    end && !windowError
      ? new Date(end.getTime() + BUFFER_MINUTES * 60_000)
      : null;

  const canSubmit =
    hasVenueAndDate &&
    hasCompleteWindow &&
    !isLoadingAvailability &&
    !windowError &&
    !conflict;

  const fieldErrors = state.fieldErrors ?? {};

  if (rooms.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center gap-2 rounded border border-neutral-300 bg-surface p-6 text-center sm:p-8">
        <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded bg-neutral-100 text-neutral-600">
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            meeting_room
          </span>
        </span>
        <h2 className="text-title-md text-neutral-900">
          No venues are currently available
        </h2>
        <p className="max-w-md text-body-md text-neutral-600">
          An administrator must activate at least one campus venue before booking
          requests can be submitted.
        </p>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
      {/* Left Column: Read-Only Room Availability */}
      <section className="overflow-hidden rounded border border-neutral-300 bg-surface lg:col-span-5">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-50 px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-primary-700"
              aria-hidden="true"
            >
              calendar_month
            </span>
            <h2 className="text-title-md text-neutral-900">
              Venue availability
            </h2>
          </div>
          {selectedRoom ? (
            <span className="text-label-md text-neutral-600 tabular-nums">
              Max {selectedRoom.capacity} seats
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="booking-room"
                className="text-label-md text-neutral-900"
              >
                Venue
              </label>
              <select
                id="booking-room"
                value={roomId}
                onChange={(event) => setRoomId(event.target.value)}
                aria-invalid={Boolean(fieldErrors.room_id) || undefined}
                aria-describedby={
                  fieldErrors.room_id ? "booking-room-error" : undefined
                }
                className="min-h-[40px] w-full cursor-pointer rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
              >
                <option value="">Select a campus venue</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
              {fieldErrors.room_id ? (
                <p
                  id="booking-room-error"
                  className="text-label-md text-danger-700"
                >
                  {fieldErrors.room_id}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="booking-date"
                className="text-label-md text-neutral-900"
              >
                Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={today}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-invalid={Boolean(fieldErrors.date) || undefined}
                aria-describedby={
                  fieldErrors.date ? "booking-date-error" : undefined
                }
                className="min-h-[40px] w-full cursor-pointer rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 tabular-nums focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
              />
              {fieldErrors.date ? (
                <p
                  id="booking-date-error"
                  className="text-label-md text-danger-700"
                >
                  {fieldErrors.date}
                </p>
              ) : null}
            </div>
          </div>

          {selectedRoom ? (
            <div className="flex flex-col gap-0.5 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-body-md text-neutral-600">
              <span className="text-label-md text-neutral-900">
                {selectedRoom.location && selectedRoom.location.trim().length > 0
                  ? selectedRoom.location
                  : "Campus venue"}
              </span>
              <span>
                {selectedRoom.amenities.length > 0
                  ? selectedRoom.amenities.join(", ")
                  : "Standard venue setup"}
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <span className="text-label-md uppercase tracking-wider text-neutral-600">
              Scheduled blocks
            </span>

            {!hasVenueAndDate ? (
              <div className="flex items-start gap-2.5 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-3 text-body-md text-neutral-600">
                <span
                  className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-neutral-600"
                  aria-hidden="true"
                >
                  calendar_today
                </span>
                <span>
                  Select a campus venue and date above to view scheduled
                  reservations and blackout windows.
                </span>
              </div>
            ) : isLoadingAvailability ? (
              <div
                role="status"
                aria-busy="true"
                className="flex flex-col gap-2"
              >
                <span className="sr-only">Loading venue schedule…</span>
                <div className="h-14 animate-pulse rounded border border-neutral-300 bg-neutral-200 motion-reduce:animate-none" />
                <div className="h-14 animate-pulse rounded border border-neutral-300 bg-neutral-200 motion-reduce:animate-none" />
              </div>
            ) : availabilityError ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded border border-warning-700/30 bg-warning-100 px-3.5 py-2.5 text-body-md text-warning-700"
              >
                <span
                  className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
                  aria-hidden="true"
                >
                  warning
                </span>
                <span>{availabilityError}</span>
              </div>
            ) : busy.length === 0 ? (
              <div className="flex items-center justify-between gap-3 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-3">
                <div className="flex flex-col">
                  <span className="text-label-lg text-neutral-900">
                    Day is open
                  </span>
                  <span className="text-body-md text-neutral-600">
                    No approved bookings or blackout windows scheduled for this
                    date.
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700">
                  <span
                    className="material-symbols-outlined text-[14px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Open</span>
                </span>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {busy.map((period, index) => {
                  const isBlackout = period.source === "blackout";
                  const rangeLabel = `${formatCampusTime(period.startsAt)} – ${formatCampusTime(period.bufferEnd)}`;

                  return (
                    <li
                      key={`${period.source}-${period.startsAt.toISOString()}-${index}`}
                      className="flex items-center justify-between gap-3 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5"
                    >
                      <div className="flex flex-col">
                        <span className="font-mono text-label-lg text-neutral-900 tabular-nums">
                          {rangeLabel}
                        </span>
                        <span className="text-body-md text-neutral-600">
                          {isBlackout
                            ? (period.label ?? "Blackout window")
                            : "Reserved (includes 15-minute buffer)"}
                        </span>
                      </div>
                      {isBlackout ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-label-md text-neutral-600">
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            block
                          </span>
                          <span>Blocked</span>
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700">
                          <span
                            className="material-symbols-outlined text-[14px]"
                            aria-hidden="true"
                          >
                            event_busy
                          </span>
                          <span>Booked</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="text-body-md text-neutral-600">
              A {BUFFER_MINUTES}-minute transition buffer is enforced around
              approved bookings and blackouts.
            </p>
          </div>
        </div>
      </section>

      {/* Right Column: Booking Request Form */}
      <section className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-4 sm:gap-5 sm:p-6 lg:col-span-7">
        <div className="flex items-center justify-between gap-4 border-b border-neutral-300 pb-3 sm:pb-4">
          <h2 className="text-title-lg text-neutral-900">
            Booking request details
          </h2>
          <span className="text-label-md text-neutral-600">
            Enters pending queue
          </span>
        </div>

        {/* Live Window / Conflict Banner */}
        {!hasVenueAndDate || !hasCompleteWindow ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded border border-neutral-300 bg-neutral-50 px-4 py-3 text-neutral-900"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-primary-700"
              aria-hidden="true"
            >
              info
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg">
                Select a venue, date, and time window
              </span>
              <span className="text-body-md text-neutral-600">
                Availability and the {BUFFER_MINUTES}-minute transition buffer
                will be verified automatically once all scheduling fields are
                entered.
              </span>
            </div>
          </div>
        ) : windowError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded border border-danger-700/30 bg-danger-100 px-4 py-3 text-danger-700"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              error
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg">Adjust your booking time</span>
              <span className="text-body-md">{windowError}</span>
            </div>
          </div>
        ) : conflict ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded border border-danger-700/30 bg-danger-100 px-4 py-3 text-danger-700"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              error
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg">
                Scheduling conflict detected
              </span>
              <span className="text-body-md">
                This time overlaps an approved booking, a blackout window, or a
                15-minute transition buffer.
              </span>
            </div>
          </div>
        ) : availabilityError ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded border border-neutral-300 bg-neutral-50 px-4 py-3 text-neutral-900"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-neutral-600"
              aria-hidden="true"
            >
              info
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg">Availability not confirmed</span>
              <span className="text-body-md text-neutral-600">
                The server will verify this time when you submit.
              </span>
            </div>
          </div>
        ) : !isLoadingAvailability && start && end ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded border border-success-700/30 bg-success-100 px-4 py-3 text-success-700"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              check_circle
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg">
                Time window available — {BUFFER_MINUTES}-minute buffer clear
              </span>
              <span className="font-mono text-label-md tabular-nums">
                {formatCampusDateTime(start)} – {formatCampusTime(end)}
                {durationMinutes ? ` (${formatDuration(durationMinutes)}` : ""}
                {bufferEnd ? ` · Buffer ends ${formatCampusTime(bufferEnd)})` : ")"}
              </span>
            </div>
          </div>
        ) : null}

        {/* Lead-time Informational Notice (does not block submission) */}
        {withinCancelLock ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-body-md text-neutral-600"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-neutral-600"
              aria-hidden="true"
            >
              info
            </span>
            <span>
              Bookings starting within one hour cannot be cancelled online.
            </span>
          </div>
        ) : null}

        {/* Server Action Error Banner */}
        <div aria-live="polite">
          {state.error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded border border-danger-700/30 bg-danger-100 px-4 py-3 text-body-md text-danger-700"
            >
              <span
                className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
                aria-hidden="true"
              >
                error
              </span>
              <span>{state.error}</span>
            </div>
          ) : null}
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="room_id" value={roomId} />
          <input type="hidden" name="date" value={date} />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="event-title"
              className="text-label-lg text-neutral-900"
            >
              Event title
            </label>
            <input
              id="event-title"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={120}
              defaultValue=""
              placeholder="e.g., Weekly Society Meeting"
              aria-invalid={Boolean(fieldErrors.title) || undefined}
              aria-describedby={
                fieldErrors.title ? "event-title-error" : undefined
              }
              className="min-h-[40px] w-full rounded border border-neutral-300 bg-surface px-3.5 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
            />
            {fieldErrors.title ? (
              <p
                id="event-title-error"
                className="text-label-md text-danger-700"
              >
                {fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="start-time"
                className="text-label-lg text-neutral-900"
              >
                Start time
              </label>
              <input
                id="start-time"
                name="start_time"
                type="time"
                required
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                aria-invalid={Boolean(fieldErrors.start_time) || undefined}
                aria-describedby={
                  fieldErrors.start_time ? "start-time-error" : undefined
                }
                className="min-h-[40px] w-full rounded border border-neutral-300 bg-surface px-3.5 py-2 text-body-md text-neutral-900 tabular-nums focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
              />
              {fieldErrors.start_time ? (
                <p
                  id="start-time-error"
                  className="text-label-md text-danger-700"
                >
                  {fieldErrors.start_time}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="end-time"
                className="text-label-lg text-neutral-900"
              >
                End time
              </label>
              <input
                id="end-time"
                name="end_time"
                type="time"
                required
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                aria-invalid={Boolean(fieldErrors.end_time) || undefined}
                aria-describedby={
                  fieldErrors.end_time ? "end-time-error" : undefined
                }
                className="min-h-[40px] w-full rounded border border-neutral-300 bg-surface px-3.5 py-2 text-body-md text-neutral-900 tabular-nums focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
              />
              {fieldErrors.end_time ? (
                <p
                  id="end-time-error"
                  className="text-label-md text-danger-700"
                >
                  {fieldErrors.end_time}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expected-attendance"
                className="text-label-lg text-neutral-900"
              >
                Expected attendance
              </label>
              <input
                id="expected-attendance"
                name="expected_attendance"
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={selectedRoom?.capacity ?? 10000}
                step={1}
                defaultValue=""
                placeholder={
                  selectedRoom ? `Up to ${selectedRoom.capacity}` : "50"
                }
                aria-invalid={
                  Boolean(fieldErrors.expected_attendance) || undefined
                }
                aria-describedby={
                  fieldErrors.expected_attendance
                    ? "expected-attendance-error"
                    : undefined
                }
                className="min-h-[40px] w-full rounded border border-neutral-300 bg-surface px-3.5 py-2 text-body-md text-neutral-900 tabular-nums placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
              />
              {fieldErrors.expected_attendance ? (
                <p
                  id="expected-attendance-error"
                  className="text-label-md text-danger-700"
                >
                  {fieldErrors.expected_attendance}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="booking-purpose"
              className="text-label-lg text-neutral-900"
            >
              Purpose &amp; setup notes{" "}
              <span className="font-normal text-neutral-600">(optional)</span>
            </label>
            <textarea
              id="booking-purpose"
              name="purpose"
              rows={3}
              maxLength={500}
              defaultValue=""
              placeholder="Briefly describe the event and any equipment or setup needed."
              aria-invalid={Boolean(fieldErrors.purpose) || undefined}
              aria-describedby={
                fieldErrors.purpose ? "booking-purpose-error" : undefined
              }
              className="w-full rounded border border-neutral-300 bg-surface px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700"
            />
            {fieldErrors.purpose ? (
              <p
                id="booking-purpose-error"
                className="text-label-md text-danger-700"
              >
                {fieldErrors.purpose}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-neutral-300 pt-4">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
            >
              Cancel
            </Link>

            <SubmitButton
              pendingLabel="Submitting…"
              disabled={!canSubmit}
              className="min-h-[40px] cursor-pointer rounded bg-primary-700 px-5 py-2 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
            >
              Submit booking request
            </SubmitButton>
          </div>
        </form>
      </section>
    </div>
  );
}
