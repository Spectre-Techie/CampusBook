"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { campusInstant } from "@/lib/time/campus";
import { validateWindow } from "@/lib/bookings/rules";
import { createClient } from "@/lib/supabase/server";

export type BookingFormState = {
  error: string | null;
  fieldErrors?: Partial<
    Record<
      "room_id" | "date" | "start_time" | "end_time" | "title" | "expected_attendance" | "purpose",
      string
    >
  >;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

const ERROR_MESSAGES: Record<string, string> = {
  BK001: "This venue is not available for booking.",
  BK002: "Expected attendance is more than this venue can hold.",
  BK003: "This time overlaps an approved booking or its 15-minute buffer. Choose another time.",
  BK004: "Bookings must be between 30 minutes and 8 hours.",
  BK005: "The start time must be in the future.",
  BK006: "Your account is not linked to a student organization.",
  BK007: "This venue is blacked out for this time, including its 15-minute buffer.",
  BK008: "The title must be at least 3 characters.",
  "42501": "Your organization is not active yet, so booking requests are unavailable.",
};

const GENERIC_ERROR = "Unable to submit your request right now. Try again shortly.";

export async function createBookingRequest(
  _previous: BookingFormState,
  formData: FormData
): Promise<BookingFormState> {
  const roomId = String(formData.get("room_id") ?? "");
  const date = String(formData.get("date") ?? "");
  const startTime = String(formData.get("start_time") ?? "");
  const endTime = String(formData.get("end_time") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const purpose = String(formData.get("purpose") ?? "").trim();
  const attendance = Number(formData.get("expected_attendance"));

  const fieldErrors: NonNullable<BookingFormState["fieldErrors"]> = {};
  if (!UUID.test(roomId)) fieldErrors.room_id = "Choose a venue.";
  if (!DATE.test(date)) fieldErrors.date = "Choose a date.";
  if (!TIME.test(startTime)) fieldErrors.start_time = "Choose a start time.";
  if (!TIME.test(endTime)) fieldErrors.end_time = "Choose an end time.";
  if (title.length < 3 || title.length > 120) {
    fieldErrors.title = "Title must be 3 to 120 characters.";
  }
  if (!Number.isInteger(attendance) || attendance < 1 || attendance > 10000) {
    fieldErrors.expected_attendance = "Enter a whole number of attendees.";
  }
  if (purpose.length > 500) fieldErrors.purpose = "Keep notes under 500 characters.";

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Check the highlighted fields.", fieldErrors };
  }

  const start = campusInstant(date, startTime);
  const end = campusInstant(date, endTime);
  const windowError = validateWindow(start, end, new Date());
  if (windowError) {
    return { error: windowError };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("create_booking_request", {
      p_room_id: roomId,
      p_title: title,
      p_purpose: purpose,
      p_expected_attendance: attendance,
      p_starts_at: start.toISOString(),
      p_ends_at: end.toISOString(),
    });

    if (error) {
      console.error("[createBookingRequest]", error.code, error.message);
      return { error: ERROR_MESSAGES[error.code ?? ""] ?? GENERIC_ERROR };
    }
  } catch (err) {
    console.error("[createBookingRequest]", err);
    return { error: GENERIC_ERROR };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?submitted=1");
}
