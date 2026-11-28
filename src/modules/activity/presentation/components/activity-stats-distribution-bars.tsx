"use client";

import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import type { TodoActivityKind } from "@/db/schema";
import { cn } from "@/lib/utils";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { todoStatSharePercent } from "@/modules/todo/domain/todo-stats";

import type { ActivityDistributionSegment } from "../../domain/activity-list-stats";
import {
  ACTIVITY_KIND_DISTRIBUTION_CLASS,
  ACTIVITY_PRIORITY_DISTRIBUTION_CLASS,
  ACTIVITY_STATUS_DISTRIBUTION_CLASS,
} from "../constants/activity-stats-visuals";

function segmentTooltipBody(
  segment: ActivityDistributionSegment,
  total: number,
) {
  const percent = todoStatSharePercent(segment.count, total);
  const share = percent !== null ? `${percent}% of events` : "0% of events";

  return (
    <ChartTooltipCard
      footer="Click to filter · Click again to clear"
      subtitle={share}
      title={segment.label}
      value={segment.count}
      valueLabel="events"
    />
  );
}

type SegmentedBarProps = {
  segments: ActivityDistributionSegment[];
  total: number;
  colorMap: Record<string, string>;
  onSegmentClick?: (
    value: TodoActivityKind | TodoStatus | TodoPriority,
  ) => void;
  filterAriaLabel: string;
  dotKeys?: string[];
};

function SegmentedBar({
  segments,
  total,
  colorMap,
  onSegmentClick,
  filterAriaLabel,
  dotKeys = [],
}: SegmentedBarProps) {
  const hasData = segments.some((s) => s.count > 0);
  const interactive = Boolean(onSegmentClick);

  const renderSegment = (segment: ActivityDistributionSegment) => {
    const isDot =
      dotKeys.includes(segment.key) &&
      segment.count > 0 &&
      segment.share < 0.08;

    const pillClass = cn(
      "block h-3.5 rounded-full",
      isDot ? "size-3.5" : "w-full min-w-[6px]",
      colorMap[segment.key] ?? "bg-muted-foreground/30",
      segment.count === 0 && "opacity-40",
    );

    const layoutStyle = isDot
      ? undefined
      : ({ flexGrow: segment.weight, flexBasis: 0 } as const);

    const pill = <span className={pillClass} />;

    if (!interactive) {
      return (
        <span
          className={cn(
            "flex h-6 items-center",
            isDot ? "w-3.5" : "min-w-[6px]",
          )}
          key={segment.key}
          style={layoutStyle}
        >
          {pill}
        </span>
      );
    }

    return (
      <Tooltip key={segment.key}>
        <TooltipTrigger
          aria-label={`${segment.label}, ${segment.count}. ${filterAriaLabel}`}
          className={cn(
            "flex h-6 items-center p-0 outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring",
            isDot ? "w-3.5 shrink-0" : "min-w-[6px]",
          )}
          delay={200}
          onClick={() => onSegmentClick?.(segment.filterValue)}
          render={<button type="button" />}
          style={layoutStyle}
        >
          {pill}
        </TooltipTrigger>
        <TooltipPopup
          className="border-0 bg-transparent p-0 shadow-none"
          portalProps={{ className: "z-[200]" }}
          side="top"
          sideOffset={8}
        >
          {segmentTooltipBody(segment, total)}
        </TooltipPopup>
      </Tooltip>
    );
  };

  if (!hasData) {
    return (
      <div className="flex h-6 w-full min-w-0 items-center gap-1.5">
        {segments.map((segment) => (
          <span
            className={cn(
              "h-3.5 min-w-[6px] flex-1 rounded-full opacity-35",
              colorMap[segment.key] ?? "bg-muted-foreground/25",
            )}
            key={segment.key}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex h-6 w-full min-w-0 items-center gap-1.5"
      role={interactive ? "group" : undefined}
    >
      {segments.map(renderSegment)}
    </div>
  );
}

export function ActivityKindDistributionBar(props: {
  segments: ActivityDistributionSegment[];
  total: number;
  onSegmentClick?: (kind: TodoActivityKind) => void;
}) {
  return (
    <SegmentedBar
      colorMap={ACTIVITY_KIND_DISTRIBUTION_CLASS}
      filterAriaLabel="Filter feed by action type"
      onSegmentClick={
        props.onSegmentClick
          ? (v) => props.onSegmentClick?.(v as TodoActivityKind)
          : undefined
      }
      segments={props.segments}
      total={props.total}
    />
  );
}

export function ActivityStatusDistributionBar(props: {
  segments: ActivityDistributionSegment[];
  total: number;
  onSegmentClick?: (status: TodoStatus) => void;
}) {
  return (
    <SegmentedBar
      colorMap={ACTIVITY_STATUS_DISTRIBUTION_CLASS}
      filterAriaLabel="Filter feed by todo status"
      onSegmentClick={
        props.onSegmentClick
          ? (v) => props.onSegmentClick?.(v as TodoStatus)
          : undefined
      }
      segments={props.segments}
      total={props.total}
    />
  );
}

export function ActivityPriorityDistributionBar(props: {
  segments: ActivityDistributionSegment[];
  total: number;
  onSegmentClick?: (priority: TodoPriority) => void;
}) {
  return (
    <SegmentedBar
      colorMap={ACTIVITY_PRIORITY_DISTRIBUTION_CLASS}
      dotKeys={["urgent"]}
      filterAriaLabel="Filter feed by todo priority"
      onSegmentClick={
        props.onSegmentClick
          ? (v) => props.onSegmentClick?.(v as TodoPriority)
          : undefined
      }
      segments={props.segments}
      total={props.total}
    />
  );
}
