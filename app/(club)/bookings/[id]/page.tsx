import { redirect } from "next/navigation";
import { formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

export default async function BookingDetailPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="rounded-lg border border-neutral-300 bg-white p-4 sm:p-6">
      <h1 className="text-[28px] font-semibold leading-[1.3] text-neutral-900">
        Booking Detail ({id})
      </h1>
      <p className="mt-2 text-[15px] text-neutral-600">
        Signed in as <strong className="text-neutral-900">{profile?.full_name ?? user.email}</strong> ({formatRole(profile?.role ?? "club_lead")}).
      </p>
    </div>
  );
}
