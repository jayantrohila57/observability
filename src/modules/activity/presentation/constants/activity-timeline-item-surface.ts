import { cn } from "@/lib/utils";

/** Bordered surface for each TimelineContent cell in the activity feed (compact). */
export const ACTIVITY_TIMELINE_ITEM_SURFACE_CLASS = cn(
  "mb-2 gap-1 rounded-lg border border-border/70",
  "bg-muted/25 px-3 py-2 shadow-xs dark:bg-muted/20",
  "transition-colors hover:bg-muted/40 dark:hover:bg-muted/30",
  "!pb-2 group-last/timeline-item:mb-0",
);
