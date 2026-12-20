"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CancelResult = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Fixed, user-safe messages keyed by our own SQLSTATE codes. Raw database
// text is never shown to the user.
const CANCEL_MESSAGES: Record<string, string> = {
  BK010: "This booking could not be found.",
  BK011: "Only pending or approved bookings can be cancelled.",
  BK012: "This booking starts within one hour, so it cannot be cancelled online. Contact an administrator.",
  "42501": "Your organization is not active, so this action is unavailable.",
};

const GENERIC_CANCEL_ERROR = "Unable to cancel this booking right now. Try again shortly.";

export async function cancelBookingRequest(
  bookingId: string,
  reason: string | null = null
): Promise<CancelResult> {
  if (!UUID.test(bookingId)) {
    return { ok: false, error: "This booking could not be found." };
  }

  const trimmedReason = reason?.trim() ? reason.trim().slice(0, 300) : null;

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("cancel_booking_request", {
      p_booking_id: bookingId,
      p_reason: trimmedReason,
    });

    if (error) {
      console.error("[cancelBookingRequest]", error.code, error.message);
      return { ok: false, error: CANCEL_MESSAGES[error.code ?? ""] ?? GENERIC_CANCEL_ERROR };
    }
  } catch (err) {
    console.error("[cancelBookingRequest]", err);
    return { ok: false, error: GENERIC_CANCEL_ERROR };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}
