"use client";

import type { LucideIcon } from "lucide-react";

import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import {
  type DistributionActiveFilter,
  distributionSegmentDimmed,
} from "@/lib/distribution-segment-highlight";
import { cn } from "@/lib/utils";
import { PRIORITY_BG_CLASS, PRIORITY_TEXT_CLASS } from "@/lib/workflow-colors";
import type { TodoPriority, TodoStatus } from "../../domain/todo.types";
import type {
  DeadlineDistributionSegment,
  DistributionSegment,
} from "../../domain/todo-list-stats";
import { todoStatSharePercent } from "../../domain/todo-stats";
import { buildTrendDayLabels } from "../../domain/todo-stats-trend-labels";
import {
  DEADLINE_DISTRIBUTION_CLASS,
  PRIORITY_DISTRIBUTION_CLASS,
  STATUS_DISTRIBUTION_CLASS,
} from "../constants/todo-stats-visuals";

function segmentTooltipFooter(interactive: boolean): string {
  return interactive ? "Click to filter · Click again to clear" : "";
}

function segmentTooltipBody(
  segment: DistributionSegment,
  total: number,
  interactive: boolean,
) {
  const percent = todoStatSharePercent(segment.count, total);
  const share =
    percent !== null ? `${percent}% of active todos` : "0% of active todos";

  return (
    <ChartTooltipCard
      footer={segmentTooltipFooter(interactive)}
      subtitle={share}
      title={segment.label}
      value={segment.count}
      valueLabel="tasks"
    />
  );
}

type SegmentedDistributionBarProps = {
  segments: DistributionSegment[];
  total: number;
  className?: string;
  colorMap: Record<string, string>;
  dotKeys?: string[];
  activeFilter?: DistributionActiveFilter<TodoStatus | TodoPriority> | null;
  onSegmentClick?: (value: TodoStatus | TodoPriority) => void;
  filterAriaLabel: string;
};

function SegmentedDistributionBar({
  segments,
  total,
  className,
  colorMap,
  dotKeys = [],
  activeFilter,
  onSegmentClick,
  filterAriaLabel,
}: SegmentedDistributionBarProps) {
  const hasData = segments.some((segment) => segment.count > 0);
  const interactive = Boolean(onSegmentClick);

  const renderSegment = (segment: DistributionSegment) => {
    const isDot =
      dotKeys.includes(segment.key) &&
      segment.count > 0 &&
      segment.share < 0.08;

    const dimmed = distributionSegmentDimmed(activeFilter, segment.filterValue);

    const pillClass = cn(
      "block h-3.5 rounded-full transition-opacity",
      isDot ? "size-3.5" : "w-full min-w-[6px]",
      colorMap[segment.key] ?? "bg-muted-foreground/30",
      segment.count === 0 && "opacity-40",
      dimmed && "opacity-25",
    );

    const layoutStyle = isDot
      ? undefined
      : ({
          flexGrow: segment.weight,
          flexBasis: 0,
        } as const);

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
          {segmentTooltipBody(segment, total, interactive)}
        </TooltipPopup>
      </Tooltip>
    );
  };

  if (!hasData) {
    return (
      <div
        aria-hidden={!interactive}
        className={cn(
          "flex h-6 w-full min-w-0 items-center gap-1.5",
          className,
        )}
        role={interactive ? "group" : undefined}
      >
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
      className={cn("flex h-6 w-full min-w-0 items-center gap-1.5", className)}
      role={interactive ? "group" : undefined}
    >
      {segments.map(renderSegment)}
    </div>
  );
}

export function TodoStatusDistributionBar({
  segments,
  total,
  className,
  activeFilter,
  onSegmentClick,
}: {
  segments: DistributionSegment[];
  total: number;
  className?: string;
  activeFilter?: DistributionActiveFilter<TodoStatus> | null;
  onSegmentClick?: (status: TodoStatus) => void;
}) {
  return (
    <SegmentedDistributionBar
      activeFilter={activeFilter}
      className={className}
      colorMap={STATUS_DISTRIBUTION_CLASS}
      filterAriaLabel="Filter table by this status"
      onSegmentClick={
        onSegmentClick
          ? (value) => onSegmentClick(value as TodoStatus)
          : undefined
      }
      segments={segments}
      total={total}
    />
  );
}

export function TodoDeadlineDistributionBar({
  segments,
  total,
  className,
}: {
  segments: DeadlineDistributionSegment[];
  total: number;
  className?: string;
}) {
  const mapped: DistributionSegment[] = segments.map((segment) => ({
    ...segment,
    filterValue: "todo",
  }));

  return (
    <SegmentedDistributionBar
      className={className}
      colorMap={DEADLINE_DISTRIBUTION_CLASS}
      filterAriaLabel="Due date bucket"
      segments={mapped}
      total={total}
    />
  );
}

export function TodoPriorityDistributionBar({
  segments,
  total,
  className,
  activeFilter,
  onSegmentClick,
}: {
  segments: DistributionSegment[];
  total: number;
  className?: string;
  activeFilter?: DistributionActiveFilter<TodoPriority> | null;
  onSegmentClick?: (priority: TodoPriority) => void;
}) {
  return (
    <SegmentedDistributionBar
      activeFilter={activeFilter}
      className={className}
      colorMap={PRIORITY_DISTRIBUTION_CLASS}
      dotKeys={["priorityUrgent"]}
      filterAriaLabel="Filter table by this priority"
      onSegmentClick={
        onSegmentClick
          ? (value) => onSegmentClick(value as TodoPriority)
          : undefined
      }
      segments={segments}
      total={total}
    />
  );
}

type TodoStatsMiniBarsProps = {
  data: number[];
  pointLabels?: string[];
  className?: string;
  colorClassName?: string;
  tooltipIcon?: LucideIcon;
  tooltipTitle?: string;
  valueLabel?: string;
};

/** Vertical bar mini-chart (overdue card). */
export function TodoStatsMiniBars({
  data,
  pointLabels,
  className,
  colorClassName = PRIORITY_BG_CLASS.urgent,
  tooltipIcon,
  tooltipTitle = "Overdue",
  valueLabel = "overdue",
}: TodoStatsMiniBarsProps) {
  const max = Math.max(...data, 1);
  const tooltipEnabled = Boolean(pointLabels?.length);
  const dayKeys = pointLabels ?? buildTrendDayLabels();

  const bars = data.map((value, index) => ({
    value,
    key: dayKeys[index] ?? `overdue-trend-slot-${index}`,
    dayLabel: pointLabels?.[index],
  }));

  return (
    <div
      className={cn(
        "flex h-11 w-full items-end justify-between gap-[3px]",
        className,
      )}
      role="img"
      aria-label="Overdue trend by day"
    >
      {bars.map(({ value, key: barKey, dayLabel }) => {
        const heightPercent =
          value > 0 ? Math.max(14, Math.round((value / max) * 100)) : 0;

        const bar = (
          <span
            className={cn(
              "block min-h-0 w-full rounded-[3px]",
              value > 0 ? colorClassName : "bg-foreground/10",
            )}
            style={{ height: `${heightPercent}%` }}
          />
        );

        if (!tooltipEnabled || !dayLabel) {
          return (
            <span
              className="flex h-full max-w-[10px] min-w-0 flex-1 items-end"
              key={barKey}
            >
              {bar}
            </span>
          );
        }

        return (
          <Tooltip key={barKey}>
            <TooltipTrigger
              className="flex h-full max-w-[10px] min-w-0 flex-1 items-end outline-none"
              delay={150}
              render={<span />}
            >
              {bar}
            </TooltipTrigger>
            <TooltipPopup
              className="border-0 bg-transparent p-0 shadow-none"
              side="top"
            >
              <ChartTooltipCard
                footer="Snapshot at end of day"
                icon={tooltipIcon}
                iconClassName={PRIORITY_TEXT_CLASS.urgent}
                subtitle={dayLabel}
                title={tooltipTitle}
                value={value}
                valueLabel={valueLabel}
              />
            </TooltipPopup>
          </Tooltip>
        );
      })}
    </div>
  );
}
