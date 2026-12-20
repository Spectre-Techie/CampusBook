import Link from "next/link";
import {
  ClubRegistryTable,
  type ClubRow,
} from "@/components/ClubRegistryTable";
import { createClient } from "@/lib/supabase/server";

export default async function AdminClubsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: actionError } = await searchParams;
  const supabase = await createClient();

  const { data: clubs, error: fetchError } = await supabase
    .from("clubs")
    .select("id, name, status, no_show_count, created_at")
    .order("created_at", { ascending: false });

  // Order 'pending' clubs first, then by created_at descending within each group.
  const sortedClubs: ClubRow[] = [...((clubs as ClubRow[] | null) ?? [])].sort(
    (a, b) => {
      const aPriority = a.status === "pending" ? 0 : 1;
      const bPriority = b.status === "pending" ? 0 : 1;
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
  );

  const visibleError = fetchError ? fetchError.message : actionError;

  const errorBanner = (
    <div aria-live="polite">
      {visibleError ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-4 rounded border border-danger-700/25 bg-danger-100 px-4 py-3 text-body-md text-danger-700"
        >
          <div className="flex items-start gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="mt-0.5 h-5 w-5 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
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
