"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

export async function createRoom(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const locationRaw = String(formData.get("location") ?? "").trim();
  const capacityRaw = String(formData.get("capacity") ?? "").trim();
  const amenitiesRaw = String(formData.get("amenities") ?? "");

  if (!name) {
    redirect(
      `/rooms?error=${encodeURIComponent(
        "Venue name is required. Enter a name and try again."
      )}`
    );
  }

  const capacity = Number(capacityRaw);
  if (
    !capacityRaw ||
    !Number.isInteger(capacity) ||
    capacity < 1 ||
    capacity > 2_147_483_647
  ) {
    redirect(
      `/rooms?error=${encodeURIComponent(
        "Venue capacity must be a positive whole number of at least 1."
      )}`
    );
  }

  const location = locationRaw.length > 0 ? locationRaw : null;
  const amenities = Array.from(
    new Set(
      amenitiesRaw
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  );

  let actionError: string | null = null;

  try {
    const supabase = await createClient();

    // Rely strictly on Postgres RLS ("rooms: only super_admin can write").
    const { error } = await supabase.from("rooms").insert({
      name,
      location,
      capacity,
      amenities,
    });

    if (error) {
      console.error("[createRoom]", error);
      actionError =
        "Unable to create venue. Please try again or check server logs.";
    }
  } catch (err) {
    console.error("[createRoom]", err);
    actionError =
      "Unable to create venue right now. Reload the page and try again.";
  }

  if (actionError) {
    redirect(`/rooms?error=${encodeURIComponent(actionError)}`);
  }

  revalidatePath("/rooms");
}

export async function toggleRoomActive(
  roomId: string,
  newActive: boolean
): Promise<void> {
  if (!roomId || typeof newActive !== "boolean") {
    redirect(
      `/rooms?error=${encodeURIComponent(
        "Invalid venue status update request. Reload the page and try again."
      )}`
    );
  }

  let actionError: string | null = null;

  try {
    const supabase = await createClient();

    // Rely strictly on Postgres RLS ("rooms: only super_admin can update").
    // Chaining `.select("id")` surfaces silent 0-row updates when RLS USING(...)
    // filters out the target row for a non-super_admin caller (e.g. facility_admin).
    const { data, error } = await supabase
      .from("rooms")
      .update({ is_active: newActive })
      .eq("id", roomId)
      .select("id");

    if (error) {
      console.error("[toggleRoomActive]", error);
      actionError =
        "Unable to update venue status. Please try again or check server logs.";
    } else if (!data || data.length === 0) {
      actionError = `Update rejected by access policy. Sign in as a ${formatRole("super_admin")} to change venue status.`;
    }
  } catch (err) {
    console.error("[toggleRoomActive]", err);
    actionError =
      "Unable to update venue status right now. Reload the page and try again.";
  }

  if (actionError) {
    redirect(`/rooms?error=${encodeURIComponent(actionError)}`);
  }

  revalidatePath("/rooms");
}
