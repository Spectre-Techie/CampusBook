import { redirect } from "next/navigation";
import {
  RequestsQueueClient,
  type AdminBookingRow,
  type AdminBookingStatus,
  type AdminMetrics,
  type VenueStat,
} from "@/components/admin/RequestsQueueClient";
import { createClient } from "@/lib/supabase/server";
import {
  formatCampusDateTime,
  formatCampusTime,
} from "@/lib/time/campus";

type RawBookingRow = {
  id: string;
  title: string;
  purpose: string | null;
  expected_attendance: number | null;
  period: string;
  status: AdminBookingStatus;
  decision_reason: string | null;
  created_at: string;
  rooms: { name: string } | { name: string }[] | null;
  clubs:
    | { name: string; no_show_count: number }
    | { name: string; no_show_count: number }[]
    | null;
};

function parseTstzrange(range: string): {
  startsAt: string | null;
  endsAt: string | null;
} {
  // Postgres tstzrange serialized format: ["2027-01-26 15:15:00+00","2027-01-26 16:00:00+00")
  const match = range.match(/^[\[(]"?([^",]+)"?,"?([^"\])]+)"?[\])]$/);
  if (!match) {
    return { startsAt: null, endsAt: null };
  }
  const start = new Date(match[1]);
  const end = new Date(match[2]);
  return {
    startsAt: Number.isNaN(start.getTime()) ? null : start.toISOString(),
    endsAt: Number.isNaN(end.getTime()) ? null : end.toISOString(),
  };
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export default async function AdminRequestsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [bookingsResult, roomsResult, clubsResult] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, title, purpose, expected_attendance, period, status, decision_reason, created_at, rooms(name), clubs(name, no_show_count)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("rooms").select("id, name, is_active"),
    supabase.from("clubs").select("id, status"),
  ]);

  if (bookingsResult.error) {
    console.error("[AdminRequestsPage:bookings]", bookingsResult.error);
  }
  if (roomsResult.error) {
    console.error("[AdminRequestsPage:rooms]", roomsResult.error);
  }
  if (clubsResult.error) {
    console.error("[AdminRequestsPage:clubs]", clubsResult.error);
  }

  const rawBookings = (bookingsResult.data as RawBookingRow[] | null) ?? [];
  const rooms = (roomsResult.data as { id: string; name: string; is_active: boolean }[] | null) ?? [];
  const clubs = (clubsResult.data as { id: string; status: string }[] | null) ?? [];

  const nowMs = Date.now();

  const mapped: AdminBookingRow[] = rawBookings.map((row) => {
    const { startsAt, endsAt } = parseTstzrange(row.period);
    const room = unwrapOne(row.rooms);
    const club = unwrapOne(row.clubs);

    const dateWindowLabel =
      startsAt && endsAt
        ? `${formatCampusDateTime(startsAt)} – ${formatCampusTime(endsAt)}`
        : "Scheduled time";

    return {
      id: row.id,
      shortId: `REQ-${row.id.slice(0, 6).toUpperCase()}`,
      title: row.title,
      purpose: row.purpose,
      expectedAttendance: row.expected_attendance,
      status: row.status,
      decisionReason: row.decision_reason,
      createdAt: row.created_at,
      startsAt,
      endsAt,
      dateWindowLabel,
      roomName: room?.name ?? "Unknown venue",
      clubName: club?.name ?? "Unknown organization",
      clubNoShowCount: club?.no_show_count ?? 0,
    };
  });

  // Pending requests first (oldest submitted first), then non-pending newest first.
  const sortedRequests = [...mapped].sort((a, b) => {
    const aPending = a.status === "pending" ? 0 : 1;
    const bPending = b.status === "pending" ? 0 : 1;
    if (aPending !== bPending) return aPending - bPending;
    if (aPending === 0) {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const metrics: AdminMetrics = {
    totalBookings: mapped.length,
    pendingBookings: mapped.filter((r) => r.status === "pending").length,
    approvedBookings: mapped.filter((r) => r.status === "approved").length,
    rejectedBookings: mapped.filter((r) => r.status === "rejected").length,
    cancelledBookings: mapped.filter((r) => r.status === "cancelled").length,
    upcomingApproved: mapped.filter(
      (r) =>
        r.status === "approved" &&
        r.startsAt !== null &&
        new Date(r.startsAt).getTime() > nowMs
    ).length,
    activeRooms: rooms.filter((r) => r.is_active).length,
    totalRooms: rooms.length,
    activeClubs: clubs.filter((c) => c.status === "active").length,
    pendingClubs: clubs.filter((c) => c.status === "pending").length,
  };

  const venueMap = new Map<string, VenueStat>();
  for (const row of mapped) {
    const entry = venueMap.get(row.roomName) ?? {
      name: row.roomName,
      total: 0,
      approved: 0,
      pending: 0,
      rejected: 0,
      cancelled: 0,
    };
    entry.total += 1;
    if (row.status === "approved") entry.approved += 1;
    if (row.status === "pending") entry.pending += 1;
    if (row.status === "rejected") entry.rejected += 1;
    if (row.status === "cancelled") entry.cancelled += 1;
    venueMap.set(row.roomName, entry);
  }

  const venueBreakdown = Array.from(venueMap.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return (
    <RequestsQueueClient
      requests={sortedRequests}
      metrics={metrics}
      venueBreakdown={venueBreakdown}
    />
  );
}
