import { SkeletonBlock } from "@/components/skeletons/SkeletonBlock";

const SKELETON_ROWS = [0, 1, 2, 3, 4];

export default function AdminRequestsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading booking requests queue"
      className="flex flex-col gap-5"
    >
      <span className="sr-only">Loading booking requests queue…</span>

      {/* Title & subtitle */}
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-7 w-56" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((card) => (
          <div
            key={card}
            className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4"
          >
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-7 w-16" />
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-5 lg:col-span-5">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-2 gap-2 pt-1">
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
          </div>
        </div>
        <div className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-5 lg:col-span-7">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-6 w-full" />
          <SkeletonBlock className="h-6 w-4/5" />
          <SkeletonBlock className="h-6 w-3/5" />
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SkeletonBlock className="h-10 w-full sm:w-96" />
        <SkeletonBlock className="h-10 w-full sm:w-64" />
      </div>

      {/* Table skeleton */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-surface sm:block">
        <div className="divide-y divide-neutral-300">
          {SKELETON_ROWS.map((row) => (
            <div
              key={row}
              className="grid grid-cols-[0.7fr_2fr_1fr_1.2fr_0.8fr_auto] items-center gap-4 px-4 py-3.5"
            >
              <SkeletonBlock className="h-4 w-20" />
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="h-5 w-20 rounded-full" />
              <SkeletonBlock className="h-7 w-32 justify-self-end rounded-sm" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
