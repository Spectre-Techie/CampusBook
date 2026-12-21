import { formatClubStatus } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";
import { formatCampusDateTime } from "@/lib/time/campus";

type BookingRow = {
  id: string;
  room_id: string;
  club_id: string;
  status: "pending" | "approved" | "rejected" | "cancelled" | "no_show";
  created_at: string;
};

type RoomRow = {
  id: string;
  name: string;
  capacity: number;
  is_active: boolean;
};

type ClubRow = {
  id: string;
  name: string;
  status: "pending" | "active" | "suspended";
  no_show_count: number;
};

type AuditRow = {
  id: string;
  booking_id: string;
  action: string;
  note: string | null;
  created_at: string;
};

export default async function AdminReportsPage() {
  const supabase = await createClient();

  const [bookingsRes, roomsRes, clubsRes, auditRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, room_id, club_id, status, created_at"),
    supabase
      .from("rooms")
      .select("id, name, capacity, is_active")
      .order("name", { ascending: true }),
    supabase
      .from("clubs")
      .select("id, name, status, no_show_count")
      .order("name", { ascending: true }),
    supabase
      .from("audit_log")
      .select("id, booking_id, action, note, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const bookings = (bookingsRes.data as BookingRow[] | null) ?? [];
  const rooms = (roomsRes.data as RoomRow[] | null) ?? [];
  const clubs = (clubsRes.data as ClubRow[] | null) ?? [];
  const auditRows = (auditRes.data as AuditRow[] | null) ?? [];

  const totalBookings = bookings.length;
  const approvedCount = bookings.filter((b) => b.status === "approved").length;
  const rejectedCount = bookings.filter((b) => b.status === "rejected").length;
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length;
  const decidedCount = approvedCount + rejectedCount;
  const approvalRate =
    decidedCount > 0 ? Math.round((approvedCount / decidedCount) * 100) : 0;
  const cancellationRate =
    totalBookings > 0 ? Math.round((cancelledCount / totalBookings) * 100) : 0;
  const activeRoomsCount = rooms.filter((r) => r.is_active).length;

  const venueStats = rooms.map((room) => {
    const roomBookings = bookings.filter((b) => b.room_id === room.id);
    return {
      ...room,
      total: roomBookings.length,
      approved: roomBookings.filter((b) => b.status === "approved").length,
      pending: roomBookings.filter((b) => b.status === "pending").length,
    };
  });

  const clubStats = clubs
    .map((club) => {
      const clubBookings = bookings.filter((b) => b.club_id === club.id);
      return {
        ...club,
        total: clubBookings.length,
        approved: clubBookings.filter((b) => b.status === "approved").length,
      };
    })
    .sort((a, b) => b.total - a.total);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-headline-md text-neutral-900">
          Facility Usage &amp; Governance Reports
        </h1>
        <p className="text-body-md text-neutral-600">
          Institutional summary of venue utilization, approval outcomes,
          organization activity, and recent audit records.
        </p>
      </div>

      {/* Executive Summary KPIs */}
      <section
        aria-label="Governance summary metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <span className="text-label-md text-neutral-600">
            Total booking requests
          </span>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {totalBookings}
          </span>
          <span className="text-label-sm text-neutral-600">
            {approvedCount} approved · {rejectedCount} rejected
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <span className="text-label-md text-neutral-600">Approval rate</span>
          <span className="font-mono text-headline-md text-success-700 tabular-nums">
            {decidedCount > 0 ? `${approvalRate}%` : "—"}
          </span>
          <span className="text-label-sm text-neutral-600">
            Of {decidedCount} decided{" "}
            {decidedCount === 1 ? "request" : "requests"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <span className="text-label-md text-neutral-600">
            Cancellation rate
          </span>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {totalBookings > 0 ? `${cancellationRate}%` : "—"}
          </span>
          <span className="text-label-sm text-neutral-600">
            {cancelledCount} cancelled by organizations
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded border border-neutral-300 bg-surface p-4">
          <span className="text-label-md text-neutral-600">
            Active venue inventory
          </span>
          <span className="font-mono text-headline-md text-neutral-900 tabular-nums">
            {activeRoomsCount} / {rooms.length}
          </span>
          <span className="text-label-sm text-neutral-600">
            Bookable campus facilities
          </span>
        </div>
      </section>

      {/* 2-Column Utilization Tables */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Venue Utilization */}
        <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
          <div className="border-b border-neutral-300 px-4 py-3.5 sm:px-5">
            <h2 className="text-title-md text-neutral-900">
              Utilization by venue
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-neutral-300 bg-neutral-50">
                <tr>
                  <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                    Venue
                  </th>
                  <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                    Seats
                  </th>
                  <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                    Total
                  </th>
                  <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                    Approved
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-300">
                {venueStats.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-body-md text-neutral-600"
                    >
                      No campus venues recorded yet.
                    </td>
                  </tr>
                ) : (
                  venueStats.map((venue) => (
                    <tr key={venue.id}>
                      <td className="px-4 py-2.5">
                        <span className="text-label-lg text-neutral-900">
                          {venue.name}
                        </span>
                        {!venue.is_active ? (
                          <span className="ml-2 text-label-sm text-neutral-600">
                            (Inactive)
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-body-md text-neutral-600 tabular-nums">
                        {venue.capacity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-body-md text-neutral-900 tabular-nums">
                        {venue.total}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-body-md text-success-700 tabular-nums">
                        {venue.approved}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Organization Activity */}
        <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
          <div className="border-b border-neutral-300 px-4 py-3.5 sm:px-5">
            <h2 className="text-title-md text-neutral-900">
              Activity by organization
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-neutral-300 bg-neutral-50">
                <tr>
                  <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                    Organization
                  </th>
                  <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                    Status
                  </th>
                  <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                    Requests
                  </th>
                  <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                    Approved
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-300">
                {clubStats.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-body-md text-neutral-600"
                    >
                      No student organizations registered yet.
                    </td>
                  </tr>
                ) : (
                  clubStats.map((club) => (
                    <tr key={club.id}>
                      <td className="px-4 py-2.5 text-label-lg text-neutral-900">
                        {club.name}
                      </td>
                      <td className="px-4 py-2.5 text-body-md text-neutral-600">
                        {formatClubStatus(club.status)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-body-md text-neutral-900 tabular-nums">
                        {club.total}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-body-md text-success-700 tabular-nums">
                        {club.approved}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Recent Audit Log */}
      <section className="overflow-hidden rounded border border-neutral-300 bg-surface">
        <div className="flex items-center justify-between border-b border-neutral-300 px-4 py-3.5 sm:px-5">
          <h2 className="text-title-md text-neutral-900">
            Recent governance audit trail
          </h2>
          <span className="font-mono text-label-sm text-neutral-600 tabular-nums">
            Latest {auditRows.length} entries
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-neutral-300 bg-neutral-50">
              <tr>
                <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                  Reference
                </th>
                <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                  Action
                </th>
                <th className="px-4 py-2.5 text-label-md uppercase tracking-wider text-neutral-600">
                  Note
                </th>
                <th className="px-4 py-2.5 text-right text-label-md uppercase tracking-wider text-neutral-600">
                  Timestamp (Campus Time)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-300">
              {auditRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-body-md text-neutral-600"
                  >
                    No audit trail records have been logged yet.
                  </td>
                </tr>
              ) : (
                auditRows.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 font-mono text-label-md text-neutral-900">
                      REQ-{entry.booking_id.slice(0, 6).toUpperCase()}
                    </td>
                    <td className="px-4 py-2.5 text-label-md capitalize text-neutral-900">
                      {entry.action.replace("_", " ")}
                    </td>
                    <td className="px-4 py-2.5 text-body-md text-neutral-600">
                      {entry.note ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-label-md text-neutral-600 tabular-nums">
                      {formatCampusDateTime(entry.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
