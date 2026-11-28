import { Skeleton } from "@/components/ui/skeleton";
import { Timeline } from "@/components/ui/timeline";
import { TodoFloatingPanelShell } from "@/modules/todo/presentation/components/todo-floating-panel-shell";
import { TodoScreenContent } from "@/modules/todo/presentation/components/todo-screen-content";
import { ActivityFeedSkeletonRow } from "./activity-feed-skeleton-row";

const STATS_GRID_CLASS =
  "grid shrink-0 grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4";

const STAT_SKELETON_KEYS = [
  "activity-page-stat-total",
  "activity-page-stat-action",
  "activity-page-stat-priority",
  "activity-page-stat-status",
] as const;

const FEED_SKELETON_KEYS = [
  "activity-page-feed-1",
  "activity-page-feed-2",
  "activity-page-feed-3",
  "activity-page-feed-4",
  "activity-page-feed-5",
  "activity-page-feed-6",
  "activity-page-feed-7",
  "activity-page-feed-8",
  "activity-page-feed-9",
  "activity-page-feed-10",
] as const;

export function ActivityPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TodoScreenContent>
        <TodoFloatingPanelShell>
          <section aria-busy="true" className={STATS_GRID_CLASS}>
            {STAT_SKELETON_KEYS.map((skeletonKey) => (
              <Skeleton
                key={skeletonKey}
                className="min-h-[140px] rounded-none bg-card"
              />
            ))}
          </section>
        </TodoFloatingPanelShell>
        <TodoFloatingPanelShell fill innerClassName="overflow-hidden">
          <header className="flex shrink-0 border-b border-border/70 bg-card px-5 py-3.5">
            <Skeleton className="h-8 w-full max-w-xl rounded-md" />
          </header>
          <Timeline aria-hidden className="px-5 pt-3">
            {FEED_SKELETON_KEYS.map((rowKey) => (
              <ActivityFeedSkeletonRow key={rowKey} />
            ))}
          </Timeline>
        </TodoFloatingPanelShell>
      </TodoScreenContent>
    </div>
  );
}
