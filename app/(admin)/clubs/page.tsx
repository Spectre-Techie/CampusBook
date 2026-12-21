import Link from "next/link";
import {
  ClubRegistryTable,
  type ClubLeadInfo,
  type ClubRow,
  type ClubStatus,
} from "@/components/ClubRegistryTable";
import { createClient } from "@/lib/supabase/server";

type RawClub = {
  id: string;
  name: string;
  status: ClubStatus;
  no_show_count: number;
  created_at: string;
  faculty_or_department: string | null;
  category: string | null;
  description: string | null;
};

type RawProfile = {
  full_name: string;
  club_id: string | null;
  registration_number: string | null;
  department: string | null;
  phone_number: string | null;
};

export default async function AdminClubsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: actionError } = await searchParams;
  const supabase = await createClient();

  const [clubsResult, profilesResult] = await Promise.all([
    supabase
      .from("clubs")
      .select(
        "id, name, status, no_show_count, created_at, faculty_or_department, category, description"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("full_name, club_id, registration_number, department, phone_number")
      .not("club_id", "is", null),
  ]);

  if (clubsResult.error) {
    console.error("[AdminClubsPage:clubs]", clubsResult.error);
  }
  if (profilesResult.error) {
    console.error("[AdminClubsPage:profiles]", profilesResult.error);
  }

  const leadByClubId = new Map<string, ClubLeadInfo>();
  for (const profile of (profilesResult.data as RawProfile[] | null) ?? []) {
    if (profile.club_id && !leadByClubId.has(profile.club_id)) {
      leadByClubId.set(profile.club_id, {
        fullName: profile.full_name,
        registrationNumber: profile.registration_number,
        department: profile.department,
        phoneNumber: profile.phone_number,
      });
    }
  }

  const rawClubs = (clubsResult.data as RawClub[] | null) ?? [];
  const mergedClubs: ClubRow[] = rawClubs.map((club) => ({
    id: club.id,
    name: club.name,
    status: club.status,
    no_show_count: club.no_show_count,
    created_at: club.created_at,
    faculty_or_department: club.faculty_or_department,
    category: club.category,
    description: club.description,
    lead: leadByClubId.get(club.id) ?? null,
  }));

  // Order 'pending' clubs first, then by created_at descending within each group.
  const sortedClubs: ClubRow[] = [...mergedClubs].sort((a, b) => {
    const aPriority = a.status === "pending" ? 0 : 1;
    const bPriority = b.status === "pending" ? 0 : 1;
    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const visibleError = clubsResult.error
    ? "Unable to load registered student organizations. Please ensure database migrations are up to date and try again."
    : actionError;

  const errorBanner = (
    <div aria-live="polite">
      {visibleError ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-4 rounded border border-danger-700/25 bg-danger-100 px-4 py-3 text-body-md text-danger-700"
        >
          <div className="flex items-start gap-2.5">
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              error
            </span>
            <span>{visibleError}</span>
          </div>
          {actionError ? (
            <Link
              href="/clubs"
              className="shrink-0 font-medium text-danger-700 underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              Dismiss
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return <ClubRegistryTable clubs={sortedClubs} errorBanner={errorBanner} />;
}
