import type { BusyPeriod } from "@/lib/bookings/rules";

type BusyRow = { starts_at: string; buffer_end: string; source: string; label: string | null };

export function mapBusyRows(rows: BusyRow[]): BusyPeriod[] {
  return rows
    .map((r) => ({
      startsAt: new Date(r.starts_at),
      bufferEnd: new Date(r.buffer_end),
      source: r.source === "blackout" ? ("blackout" as const) : ("booking" as const),
      label: r.label,
    }))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}
