import { SkeletonBlock } from "@/components/skeletons/SkeletonBlock";

const SKELETON_ROWS = [0, 1, 2, 3, 4];

export default function AdminClubsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading club registry"
      className="flex flex-col gap-4 sm:gap-5"
    >
      <span className="sr-only">Loading club registry…</span>

      {/* Header row skeleton: title + subtitle + search input + summary chip */}
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-start justify-between gap-2 sm:block">
          <div className="flex flex-col gap-2">
            <SkeletonBlock className="h-7 w-40" />
            <SkeletonBlock className="h-4 w-64 max-w-full sm:w-80" />
          </div>
          <SkeletonBlock className="h-7 w-28 shrink-0 sm:hidden" />
        </div>

        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-9 w-full sm:w-56" />
          <SkeletonBlock className="hidden h-8 w-36 shrink-0 sm:block" />
        </div>
      </div>

      {/* Desktop table skeleton (sm and above) */}
      <section className="hidden overflow-hidden rounded border border-neutral-300 bg-surface sm:block">
        <div className="grid grid-cols-[2fr_1fr_1fr_auto] items-center gap-4 border-b border-neutral-300 bg-neutral-50 px-4 py-3">
          <SkeletonBlock className="h-3.5 w-24" />
          <SkeletonBlock className="h-3.5 w-16" />
          <SkeletonBlock className="h-3.5 w-24" />
          <SkeletonBlock className="h-3.5 w-16 justify-self-end" />
        </div>

        <div className="divide-y divide-neutral-300">
          {SKELETON_ROWS.map((row) => (
            <div
              key={row}
              className="grid grid-cols-[2fr_1fr_1fr_auto] items-center gap-4 px-4 py-3"
            >
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-5 w-20 rounded-full" />
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-7 w-20 justify-self-end rounded-sm" />
            </div>
          ))}
        </div>
      </section>

      {/* Mobile stacked cards skeleton (below sm) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {SKELETON_ROWS.slice(0, 4).map((row) => (
          <div
            key={row}
            className="flex flex-col gap-3 rounded border border-neutral-300 bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <SkeletonBlock className="h-4 w-44" />
                <SkeletonBlock className="h-3.5 w-32" />
              </div>
              <SkeletonBlock className="h-5 w-20 shrink-0 rounded-full" />
            </div>
            <SkeletonBlock className="h-8 w-full rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
