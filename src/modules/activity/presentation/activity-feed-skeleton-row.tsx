import { Skeleton } from "@/components/ui/skeleton";
import {
  TimelineConnector,
  TimelineContent,
  TimelineHeader,
  TimelineItem,
  TimelineMarker,
  TimelineRail,
} from "@/components/ui/timeline";

import { ACTIVITY_TIMELINE_ITEM_SURFACE_CLASS } from "./constants/activity-timeline-item-surface";

export function ActivityFeedSkeletonRow() {
  return (
    <TimelineItem className="gap-2.5">
      <TimelineRail className="w-7">
        <TimelineMarker className="size-7">
          <Skeleton className="size-3.5 rounded-full" />
        </TimelineMarker>
        <TimelineConnector />
      </TimelineRail>
      <TimelineContent className={ACTIVITY_TIMELINE_ITEM_SURFACE_CLASS}>
        <TimelineHeader>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="ms-auto h-3 w-12" />
        </TimelineHeader>
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-3 w-36" />
      </TimelineContent>
    </TimelineItem>
  );
}
