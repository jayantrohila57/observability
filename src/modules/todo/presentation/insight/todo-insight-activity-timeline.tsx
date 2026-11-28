"use client";

import { Badge } from "@/components/ui/badge";
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineHeader,
  TimelineItem,
  TimelineMarker,
  TimelineRail,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";
import type { TodoActivityEvent } from "@/db/schema";
import { cn } from "@/lib/utils";
import { activityChangeLines } from "@/modules/activity/domain/activity-changes";
import { ACTIVITY_EVENT_META } from "@/modules/activity/domain/activity-event-meta";
import {
  ACTIVITY_ROW_HEADLINE,
  activityRowBadges,
  activityRowDescriptionView,
} from "@/modules/activity/domain/activity-row-copy";
import {
  formatActivityRowClock,
  formatActivityRowFooter,
} from "@/modules/activity/domain/activity-timestamp";
import { ActivityChangeValueDiffList } from "@/modules/activity/presentation/activity-change-value-diff";

type TodoInsightActivityTimelineProps = {
  events: TodoActivityEvent[];
};

function activitySpanLabel(events: TodoActivityEvent[]): string | null {
  if (events.length < 2) {
    return events.length === 1 ? "1 event" : null;
  }
  const times = events.map((e) =>
    new Date(
      typeof e.occurredAt === "string"
        ? e.occurredAt
        : e.occurredAt.toISOString(),
    ).getTime(),
  );
  const min = Math.min(...times);
  const max = Math.max(...times);
  const minutes = Math.round((max - min) / 60_000);
  if (minutes < 60) {
    return `${events.length} events over ${minutes}m`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 48) {
    return `${events.length} events over ${hours}h`;
  }
  const days = Math.round(hours / 24);
  return `${events.length} events over ${days}d`;
}

function InsightActivityRow({ event }: { event: TodoActivityEvent }) {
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
    <TimelineItem className="gap-3">
      <TimelineRail className="w-7">
        <TimelineMarker className="size-7 border-border/80 bg-card [&>svg]:size-3">
          <Icon aria-hidden className={cn(meta.iconClassName)} />
        </TimelineMarker>
        <TimelineConnector className="bg-border/70" />
      </TimelineRail>
      <TimelineContent className="gap-2 pb-6">
        <TimelineHeader className="gap-x-2 gap-y-1">
          <TimelineTitle className="font-medium text-sm">
            {ACTIVITY_ROW_HEADLINE[event.kind]}
          </TimelineTitle>
          {badges.slice(0, 2).map((badge) => (
            <Badge key={badge} size="sm" variant="secondary">
              {badge}
            </Badge>
          ))}
          <TimelineTime
            className="text-muted-foreground text-xs"
            dateTime={dateTime}
          >
            {clock}
          </TimelineTime>
        </TimelineHeader>
        {view.meta ? (
          <p className="text-muted-foreground text-xs leading-relaxed">
            {view.meta}
          </p>
        ) : null}
        {view.changes && view.changes.length > 0 ? (
          <ActivityChangeValueDiffList lines={view.changes} />
        ) : null}
        <p className="text-muted-foreground text-[11px] tabular-nums">
          {footerWhen}
        </p>
      </TimelineContent>
    </TimelineItem>
  );
}

export function TodoInsightActivityTimeline({
  events,
}: TodoInsightActivityTimelineProps) {
  const span = activitySpanLabel(events);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-medium text-muted-foreground text-xs uppercase tracking-wider">
          Event log
        </h3>
        {span ? (
          <span className="text-muted-foreground text-xs tabular-nums">
            {span}
          </span>
        ) : null}
      </div>
      <Timeline>
        {events.map((event) => (
          <InsightActivityRow event={event} key={event.id} />
        ))}
      </Timeline>
    </div>
  );
}
