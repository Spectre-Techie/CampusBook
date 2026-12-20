export const BUFFER_MINUTES = 15;
export const MIN_BOOKING_MINUTES = 30;
export const MAX_BOOKING_MINUTES = 480;
export const CANCEL_LOCK_MINUTES = 60;

const MS_PER_MINUTE = 60_000;

export type BusyPeriod = { startsAt: Date; bufferEnd: Date; source: "booking" | "blackout"; label: string | null };

// Requested footprint is [start, end + buffer). A busy footprint is
// [startsAt, bufferEnd). Overlap means the gap between events is under 15 minutes.
export function hasConflict(start: Date, end: Date, busy: BusyPeriod[]): boolean {
  const footprintEnd = new Date(end.getTime() + BUFFER_MINUTES * MS_PER_MINUTE);
  return busy.some((b) => start < b.bufferEnd && b.startsAt < footprintEnd);
}

export function validateWindow(start: Date, end: Date, now: Date): string | null {
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "Enter a valid date and time.";
  }
  const minutes = (end.getTime() - start.getTime()) / MS_PER_MINUTE;
  if (minutes < MIN_BOOKING_MINUTES || minutes > MAX_BOOKING_MINUTES) {
    return `Bookings must be between ${MIN_BOOKING_MINUTES} minutes and ${MAX_BOOKING_MINUTES / 60} hours.`;
  }
  if (start <= now) {
    return "Choose a start time in the future.";
  }
  return null;
}

// A booking created inside the cancellation lock cannot be cancelled online.
// The form surfaces this before submission so the club is not surprised.
export function isWithinCancelLock(start: Date, now: Date): boolean {
  return start.getTime() - now.getTime() <= CANCEL_LOCK_MINUTES * MS_PER_MINUTE;
}
