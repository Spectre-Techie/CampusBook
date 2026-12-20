import { SkeletonBlock } from "@/components/skeletons/SkeletonBlock";

export default function ClubDashboardLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading dashboard"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <span className="sr-only">Loading dashboard…</span>

      {/* Header row skeleton: title + subtitle + primary action button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <SkeletonBlock className="h-7 w-56 sm:w-72" />
          <SkeletonBlock className="h-4 w-72 max-w-full sm:w-96" />
        </div>
        <SkeletonBlock className="h-10 w-full sm:w-44" />
      </div>

      {/* Main card skeleton: status banner / recent booking requests */}
      <section className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <SkeletonBlock className="h-5 w-48" />
          <SkeletonBlock className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex flex-col gap-2.5 pt-1">
          <SkeletonBlock className="h-4 w-full max-w-2xl" />
          <SkeletonBlock className="h-4 w-4/5 max-w-xl" />
        </div>
        <div className="mt-2 flex flex-col gap-3 border-t border-neutral-300 pt-5">
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </section>
    </div>
  );
}
