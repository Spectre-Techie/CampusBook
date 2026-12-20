"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type DecisionResult = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DECISION_MESSAGES: Record<string, string> = {
  BK010: "This request could not be found.",
  BK021: "Provide a brief rejection reason (at least 3 characters).",
  BK022: "This request was already decided or cancelled.",
  BK007: "Cannot approve: this venue is blacked out during the requested time.",
  "23P01":
    "Cannot approve: this booking overlaps another approved booking or its 15-minute transition buffer.",
  "42501": "You do not have permission to decide booking requests.",
};

const GENERIC_APPROVE_ERROR =
  "Unable to approve this request right now. Try again shortly.";
const GENERIC_REJECT_ERROR =
  "Unable to reject this request right now. Try again shortly.";

export async function approveBookingRequest(
  bookingId: string
): Promise<DecisionResult> {
  if (!UUID.test(bookingId)) {
    return { ok: false, error: "This request could not be found." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("decide_booking_request", {
      p_booking_id: bookingId,
      p_decision: "approved",
      p_reason: null,
    });

    if (error) {
      console.error("[approveBookingRequest]", error.code, error.message);
      return {
        ok: false,
        error: DECISION_MESSAGES[error.code ?? ""] ?? GENERIC_APPROVE_ERROR,
      };
    }
  } catch (err) {
    console.error("[approveBookingRequest]", err);
    return { ok: false, error: GENERIC_APPROVE_ERROR };
  }

  revalidatePath("/requests");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function rejectBookingRequest(
  bookingId: string,
  reason: string
): Promise<DecisionResult> {
  if (!UUID.test(bookingId)) {
    return { ok: false, error: "This request could not be found." };
  }

  const trimmedReason = reason.trim().slice(0, 500);
  if (trimmedReason.length < 3) {
    return {
      ok: false,
      error: "Provide a brief rejection reason (at least 3 characters).",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc("decide_booking_request", {
      p_booking_id: bookingId,
      p_decision: "rejected",
      p_reason: trimmedReason,
    });

    if (error) {
      console.error("[rejectBookingRequest]", error.code, error.message);
      return {
        ok: false,
        error: DECISION_MESSAGES[error.code ?? ""] ?? GENERIC_REJECT_ERROR,
      };
    }
  } catch (err) {
    console.error("[rejectBookingRequest]", err);
    return { ok: false, error: GENERIC_REJECT_ERROR };
  }

  revalidatePath("/requests");
  revalidatePath("/dashboard");
  return { ok: true };
}
