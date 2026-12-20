"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

export async function updateClubStatus(
  clubId: string,
  newStatus: "active" | "suspended"
): Promise<void> {
  if (!clubId || (newStatus !== "active" && newStatus !== "suspended")) {
    redirect(
      `/clubs?error=${encodeURIComponent(
        "Invalid club status update request. Reload the page and try again."
      )}`
    );
  }

  let actionError: string | null = null;

  try {
    const supabase = await createClient();

    // Rely strictly on Postgres RLS ("clubs: only super_admin can update club status").
    // Chaining `.select("id")` surfaces silent 0-row updates when RLS USING(...)
    // filters out the target row for a non-super_admin caller (e.g. facility_admin).
    const { data, error } = await supabase
      .from("clubs")
      .update({ status: newStatus })
      .eq("id", clubId)
      .select("id");

    if (error) {
      console.error("[updateClubStatus]", error);
      actionError =
        "Unable to update club status. Please try again or check server logs.";
    } else if (!data || data.length === 0) {
      actionError = `Update rejected by access policy. Sign in as a ${formatRole("super_admin")} to change club status.`;
    }
  } catch {
    actionError =
      "Unable to update club status right now. Reload the page and try again.";
  }

  if (actionError) {
    redirect(`/clubs?error=${encodeURIComponent(actionError)}`);
  }

  revalidatePath("/clubs");
}
