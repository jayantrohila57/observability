"use client";

import { Badge } from "@/components/ui/badge";
import {
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineItem,
  TimelineMarker,
  TimelineRail,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";
import type { TodoActivityEvent } from "@/db/schema";
import { cn } from "@/lib/utils";

import { activityChangeLines } from "../domain/activity-changes";
import { ACTIVITY_EVENT_META } from "../domain/activity-event-meta";
import {
  ACTIVITY_ROW_HEADLINE,
  activityRowBadges,
  activityRowDescriptionView,
} from "../domain/activity-row-copy";
import {
  formatActivityRowClock,
  formatActivityRowFooter,
} from "../domain/activity-timestamp";
import { ActivityChangeValueDiffList } from "./activity-change-value-diff";
import { ACTIVITY_TIMELINE_ITEM_SURFACE_CLASS } from "./constants/activity-timeline-item-surface";

type ActivityFeedRowProps = {
  event: TodoActivityEvent;
};

export function ActivityFeedRow({ event }: ActivityFeedRowProps) {
  const meta = ACTIVITY_EVENT_META[event.kind];
  const Icon = meta.icon;
  const detailRecord = event.detail as Record<string, unknown> | null;
  const changeLines = activityChangeLines(event.kind, detailRecord);
  const badges = activityRowBadges(event.kind, detailRecord, changeLines);
  const view = activityRowDescriptionView(
    event.kind,
    event.todoTitle,
    detailRecord,
  );
  const dateTime =
    typeof event.occurredAt === "string"
      ? event.occurredAt
      : event.occurredAt.toISOString();
  const clock = formatActivityRowClock(event.occurredAt);
  const footerWhen = formatActivityRowFooter(event.occurredAt);

  return (
    <TimelineItem className="gap-2.5">
      <TimelineRail className="w-7">
        <TimelineMarker className="size-7 [&>svg]:size-3">
          <Icon aria-hidden className={cn(meta.iconClassName)} />
        </TimelineMarker>
        <TimelineConnector />
      </TimelineRail>
      <TimelineContent className={ACTIVITY_TIMELINE_ITEM_SURFACE_CLASS}>
        <TimelineHeader className="gap-x-2 gap-y-0.5">
          <TimelineTitle className="font-medium text-sm">
            {ACTIVITY_ROW_HEADLINE[event.kind]}
          </TimelineTitle>
          {badges.map((badge) => (
            <Badge key={badge} size="sm" variant="secondary">
              {badge}
            </Badge>
          ))}
          <TimelineTime
            className="text-[11px]"
            dateTime={dateTime}
            title={footerWhen}
          >
            {clock}
          </TimelineTime>
        </TimelineHeader>
        {view.kicker ? (
          <TimelineDescription className="text-xs leading-snug">
            {view.kicker}
          </TimelineDescription>
        ) : null}
        <TimelineDescription className="text-pretty text-sm leading-snug">
          {view.title}
        </TimelineDescription>
        {view.meta ? (
          <p className="text-muted-foreground text-xs leading-snug">
            {view.meta}
          </p>
        ) : null}
        {view.changes && view.changes.length > 0 ? (
          <ActivityChangeValueDiffList lines={view.changes} />
        ) : null}
      </TimelineContent>
    </TimelineItem>
  );
}
