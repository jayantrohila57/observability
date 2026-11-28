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
import type { TodoVersion } from "@/db/schema";
import { cn } from "@/lib/utils";
import { formatActivityRowClock } from "@/modules/activity/domain/activity-timestamp";
import { displayDueDate } from "@/modules/todo/domain/todo.constants";

import {
  TodoPriorityBadge,
  TodoStatusBadge,
} from "../components/todo-table-cells";
import { TodoInsightTabEmptyState } from "./todo-insight-states";

type TodoInsightAuditPanelProps = {
  versions: TodoVersion[];
  currentVersion: number;
};

export function TodoInsightAuditPanel({
  versions,
  currentVersion,
}: TodoInsightAuditPanelProps) {
  if (versions.length === 0) {
    return <TodoInsightTabEmptyState tab="audit" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-medium text-muted-foreground text-xs uppercase tracking-wider">
          Version audit
        </h3>
        <span className="text-muted-foreground text-xs tabular-nums">
          {versions.length} snapshot{versions.length === 1 ? "" : "s"}
        </span>
      </div>
      <Timeline>
        {versions.map((version, index) => {
          const isCurrent = version.version === currentVersion;
          const description = version.description?.trim();
          const recordedAt =
            typeof version.recordedAt === "string"
              ? version.recordedAt
              : version.recordedAt.toISOString();

          return (
            <TimelineItem className="gap-3" key={version.id}>
              <TimelineRail className="w-7">
                <TimelineMarker
                  className={cn(
                    "size-7 font-semibold text-[10px] tabular-nums",
                    isCurrent
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border/80 bg-card text-muted-foreground",
                  )}
                >
                  v{version.version}
                </TimelineMarker>
                {index < versions.length - 1 ? (
                  <TimelineConnector className="bg-border/70" />
                ) : null}
              </TimelineRail>
              <TimelineContent className="gap-2 pb-6">
                <TimelineHeader className="gap-x-2 gap-y-1">
                  <TimelineTitle className="line-clamp-2 font-medium text-sm">
                    {version.title}
                  </TimelineTitle>
                  {isCurrent ? (
                    <Badge size="sm" variant="default">
                      Current
                    </Badge>
                  ) : null}
                  <TimelineTime
                    className="text-muted-foreground text-xs"
                    dateTime={recordedAt}
                  >
                    {formatActivityRowClock(version.recordedAt)}
                  </TimelineTime>
                </TimelineHeader>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {description ?? "No description on this version."}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <TodoStatusBadge status={version.status} />
                  <TodoPriorityBadge priority={version.priority} />
                  <span className="text-muted-foreground text-xs">
                    Due {displayDueDate(version.dueDate)}
                  </span>
                </div>
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </Timeline>
    </div>
  );
}
