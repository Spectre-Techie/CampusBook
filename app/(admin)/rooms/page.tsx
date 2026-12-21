import Link from "next/link";
import { SubmitButton } from "@/components/SubmitButton";
import { createRoom, toggleRoomActive } from "@/lib/rooms/actions";
import { createClient } from "@/lib/supabase/server";

type RoomRow = {
  id: string;
  name: string;
  location: string | null;
  capacity: number;
  amenities: string[];
  is_active: boolean;
};

function RoomStatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return (
      <span
        role="status"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success-100 px-2.5 py-0.5 text-label-md text-success-700"
      >
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          check_circle
        </span>
        <span>Active</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-label-md text-neutral-600"
    >
      <span
        className="material-symbols-outlined text-[14px]"
        aria-hidden="true"
      >
        block
      </span>
      <span>Inactive</span>
    </span>
  );
}

export default async function AdminRoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: actionError } = await searchParams;
  const supabase = await createClient();

  const { data: rooms, error: fetchError } = await supabase
    .from("rooms")
    .select("id, name, location, capacity, amenities, is_active")
    .order("name", { ascending: true });

  if (fetchError) {
    console.error("[AdminRoomsPage]", fetchError);
  }

  const roomList: RoomRow[] = (rooms as RoomRow[] | null) ?? [];
  const totalCount = roomList.length;
  const activeCount = roomList.filter((room) => room.is_active).length;
  const summaryLabel = `${totalCount} ${totalCount === 1 ? "venue" : "venues"} · ${activeCount} active`;

  const visibleError = fetchError
    ? "Unable to load venues. Please try again or check server logs."
    : actionError;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Header row: title + subtitle + summary chip */}
      <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-headline-md text-neutral-900">
            Venue Management
          </h1>
          <p className="text-body-md text-neutral-600">
            Configure bookable campus venues, capacities, and availability.
          </p>
        </div>
        <span className="shrink-0 rounded border border-neutral-300 bg-surface px-3 py-1.5 text-label-md text-neutral-900 tabular-nums">
          {summaryLabel}
        </span>
      </div>

      {/* Error banner */}
      <div aria-live="polite">
        {visibleError ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded border border-danger-700/25 bg-danger-100 px-4 py-3 text-body-md text-danger-700"
          >
            <div className="flex items-start gap-3">
              <span
                className="material-symbols-outlined mt-0.5 shrink-0 text-[20px]"
                aria-hidden="true"
              >
                error
              </span>
              <span>{visibleError}</span>
            </div>
            {actionError ? (
              <Link
                href="/rooms"
                className="shrink-0 font-medium text-danger-700 underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                Dismiss
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Collapsible Add Room Form */}
      <details
        open={roomList.length === 0}
        className="group overflow-hidden rounded border border-neutral-300 bg-surface"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b border-transparent bg-surface px-4 py-3.5 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 group-open:border-neutral-300 motion-reduce:transition-none sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-primary-700"
              aria-hidden="true"
            >
              add_circle
            </span>
            <span className="text-title-md text-neutral-900">Add venue</span>
          </span>
          <span
            className="material-symbols-outlined text-[20px] text-neutral-600 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          >
            expand_more
          </span>
        </summary>

        <form
          action={createRoom}
          className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="room-name"
              className="text-label-md text-neutral-900"
            >
              Name
            </label>
            <input
              id="room-name"
              name="name"
              type="text"
              autoComplete="off"
              required
              placeholder="e.g., Senate Lecture Hall 204"
              className="w-full rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="room-location"
              className="text-label-md text-neutral-900"
            >
              Location{" "}
              <span className="font-normal text-neutral-600">(optional)</span>
            </label>
            <input
              id="room-location"
              name="location"
              type="text"
              autoComplete="off"
              placeholder="Science Block, 2nd Floor"
              className="w-full rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="room-capacity"
              className="text-label-md text-neutral-900"
            >
              Capacity
            </label>
            <input
              id="room-capacity"
              name="capacity"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              required
              placeholder="80"
              className="w-full rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 tabular-nums placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="room-amenities"
              className="text-label-md text-neutral-900"
            >
              Amenities{" "}
              <span className="font-normal text-neutral-600">
                (comma-separated)
              </span>
            </label>
            <input
              id="room-amenities"
              name="amenities"
              type="text"
              autoComplete="off"
              placeholder="e.g., Dual Projector, Podium Microphone, Wi-Fi"
              className="w-full rounded border border-neutral-300 bg-surface px-3 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-700"
            />
          </div>

          <div className="sm:col-start-2">
            <SubmitButton
              pendingLabel="Creating…"
              className="w-full cursor-pointer rounded bg-primary-700 px-4 py-2 text-label-lg text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
            >
              Create venue
            </SubmitButton>
          </div>
        </form>
      </details>

      {/* Desktop Compact Rooms Table (sm and above) */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-surface sm:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-neutral-300 bg-neutral-50">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Name
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Location
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Capacity
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Amenities
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Status
                  </span>
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  <span className="text-label-md uppercase tracking-wider text-neutral-600">
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-300">
              {roomList.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-body-md text-neutral-600"
                  >
                    No venues have been added yet.
                  </td>
                </tr>
              ) : (
                roomList.map((room) => {
                  const boundToggle = toggleRoomActive.bind(
                    null,
                    room.id,
                    !room.is_active
                  );
                  const locationText =
                    room.location && room.location.trim().length > 0
                      ? room.location
                      : "—";
                  const amenitiesText =
                    room.amenities && room.amenities.length > 0
                      ? room.amenities.join(", ")
                      : "—";

                  return (
                    <tr
                      key={room.id}
                      className="transition-colors duration-100 hover:bg-neutral-50 motion-reduce:transition-none"
                    >
                      <td className="px-4 py-2.5">
                        <span className="text-label-lg text-neutral-900">
                          {room.name}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-body-md text-neutral-600">
                          {locationText}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        <span className="font-mono text-body-md text-neutral-900">
                          {room.capacity}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-body-md text-neutral-600">
                          {amenitiesText}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <RoomStatusBadge isActive={room.is_active} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <form action={boundToggle} className="inline-block">
                          {room.is_active ? (
                            <SubmitButton
                              pendingLabel="Deactivating…"
                              className="cursor-pointer rounded-sm border border-danger-700 bg-surface px-3 py-1 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                            >
                              Deactivate
                            </SubmitButton>
                          ) : (
                            <SubmitButton
                              pendingLabel="Activating…"
                              className="cursor-pointer rounded-sm bg-primary-700 px-3 py-1 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                            >
                              Activate
                            </SubmitButton>
                          )}
                        </form>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Stacked Room Cards (below sm) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {roomList.length === 0 ? (
          <div className="rounded border border-neutral-300 bg-surface p-6 text-center text-body-md text-neutral-600">
            No venues have been added yet.
          </div>
        ) : (
          roomList.map((room) => {
            const boundToggle = toggleRoomActive.bind(
              null,
              room.id,
              !room.is_active
            );
            const locationText =
              room.location && room.location.trim().length > 0
                ? room.location
                : "—";
            const amenitiesText =
              room.amenities && room.amenities.length > 0
                ? room.amenities.join(", ")
                : "—";

            return (
              <article
                key={room.id}
                className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-lg text-neutral-900">
                      {room.name}
                    </span>
                    <span className="text-body-md text-neutral-600">
                      {locationText}
                    </span>
                  </div>
                  <RoomStatusBadge isActive={room.is_active} />
                </div>

                <p className="text-body-md text-neutral-600 tabular-nums">
                  Capacity {room.capacity} · {amenitiesText}
                </p>

                <form action={boundToggle}>
                  {room.is_active ? (
                    <SubmitButton
                      pendingLabel="Deactivating…"
                      className="w-full cursor-pointer rounded-sm border border-danger-700 bg-surface px-3 py-2 text-label-md text-danger-700 transition-colors duration-100 hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                    >
                      Deactivate
                    </SubmitButton>
                  ) : (
                    <SubmitButton
                      pendingLabel="Activating…"
                      className="w-full cursor-pointer rounded-sm bg-primary-700 px-3 py-2 text-label-md text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                    >
                      Activate
                    </SubmitButton>
                  )}
                </form>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
