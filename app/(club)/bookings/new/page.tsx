import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookingRequestForm,
  type BookingRoom,
} from "@/components/bookings/BookingRequestForm";
import { createClient } from "@/lib/supabase/server";
import { campusToday } from "@/lib/time/campus";

export default async function NewBookingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, club_id")
    .eq("id", user.id)
    .maybeSingle();

  let club: { name: string; status: string } | null = null;
  if (profile?.club_id) {
    const { data: clubRow } = await supabase
      .from("clubs")
      .select("name, status")
      .eq("id", profile.club_id)
      .maybeSingle();
    club = clubRow;
  }

  if (!club || club.status !== "active") {
    redirect("/dashboard");
  }

  const { data: rooms, error: roomsError } = await supabase
    .from("rooms")
    .select("id, name, location, capacity, amenities")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (roomsError) {
    console.error("[NewBookingPage]", roomsError);
  }

  const activeRooms: BookingRoom[] = (rooms as BookingRoom[] | null) ?? [];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <Link
          href="/dashboard"
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-label-lg text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to dashboard</span>
        </Link>
        <h1 className="text-headline-md text-neutral-900">Request a venue</h1>
        <p className="text-body-md text-neutral-600">
          Select a campus venue and date to review scheduled reservations, then
          submit your event particulars for administrative review.
        </p>
      </div>

      <BookingRequestForm rooms={activeRooms} today={campusToday()} />
    </div>
  );
}
