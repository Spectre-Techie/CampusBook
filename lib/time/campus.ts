export const CAMPUS_TIMEZONE = "Africa/Lagos";
export const CAMPUS_UTC_OFFSET = "+01:00"; // Nigeria observes no DST.

export function campusToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CAMPUS_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function campusInstant(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${CAMPUS_UTC_OFFSET}`);
}

export function formatCampusDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPUS_TIMEZONE,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatCampusTime(value: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: CAMPUS_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
