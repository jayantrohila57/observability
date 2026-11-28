"use client";

import type { LucideIcon } from "lucide-react";
import {
  ActivityIcon,
  ChartNoAxesColumnIncreasingIcon,
  InfoIcon,
  LayersIcon,
  SignalHighIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/ui/sparkline";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import type { TodoActivityKind } from "@/db/schema";
import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import { STATUS_TEXT_CLASS } from "@/lib/workflow-colors";
import { TODO_STATS_TREND_DAYS } from "@/modules/todo/domain/todo.constants.stats";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import {
  formatSignedPercent,
  summarizeSparklineTrend,
} from "@/modules/todo/domain/todo-stats";
import { buildTrendDayLabels } from "@/modules/todo/domain/todo-stats-trend-labels";
import { TodoFloatingPanelShell } from "@/modules/todo/presentation/components/todo-floating-panel-shell";

import type {
  ActivityStats,
  ActivityStatsTrends,
} from "../../domain/activity.types";
import {
  activityHighUrgentCount,
  activityKindDistributionSegments,
  activityPriorityDistributionSegments,
  activityStatusDistributionSegments,
} from "../../domain/activity-list-stats";
import {
  type ActivityListFilters,
  EMPTY_ACTIVITY_FILTERS,
} from "../activity-toolbar";
import { ActivityStatsErrorState } from "../states/activity-page-states";
import {
  ActivityKindDistributionBar,
  ActivityPriorityDistributionBar,
  ActivityStatusDistributionBar,
} from "./activity-stats-distribution-bars";

type ActivityStatsCardsProps = {
  error?: string | null;
  loading?: boolean;
  onRetry?: () => void;
  retrying?: boolean;
  stats: ActivityStats | null;
  statsTrends?: ActivityStatsTrends | null;
  filters: ActivityListFilters;
  onFiltersChange: (filters: ActivityListFilters) => void;
};

const STATS_GRID_CLASS =
  "grid shrink-0 grid-cols-1 gap-px overflow-visible bg-border sm:grid-cols-2 xl:grid-cols-4";

const STAT_CARD_CLASS =
  "group flex h-[140px] min-h-[140px] w-full min-w-0 flex-col justify-between gap-2 overflow-visible bg-card px-3 py-3 sm:px-4 text-start";

const STAT_VALUE_CLASS =
  "text-lg font-semibold tabular-nums leading-none tracking-tight sm:text-xl";

const VISUAL_SLOT_CLASS =
  "h-12 w-full shrink-0 overflow-visible [&_[data-slot=sparkline]]:overflow-visible";

const STATS_PANEL_INNER_CLASS = "overflow-visible pb-2 [clip-path:none]";
const STATS_PANEL_OUTER_CLASS = "relative z-20 overflow-visible";

const FOOTER_ROW_CLASS = "flex h-5 min-w-0 items-center gap-2";

const EMPTY_TREND = Array.from(
  { length: TODO_STATS_TREND_DAYS },
  () => 0,
) as number[];

const STAT_SKELETON_KEYS = [
  "activity-stat-total",
  "activity-stat-action",
  "activity-stat-priority",
  "activity-stat-status",
] as const;

const STAT_CARD_USAGE = {
  total: [
    "All activity events in the selected search and date range.",
    "Hover the chart for daily event counts.",
    "Click the title to clear action, status, and priority filters.",
  ],
  action: [
    "Breakdown by action type (created, updated, archived, etc.).",
    "Click the title to filter updates.",
    "Click a segment to filter that action; click again to clear.",
  ],
  priority: [
    "Events tied to each todo priority on create or in updates.",
    "Click the title to filter high and urgent events.",
    "Click a segment to filter one priority.",
  ],
  status: [
    "Events tied to each todo status on create or in updates.",
    "Click the title to filter done-related events.",
    "Click a segment to filter one status.",
  ],
} as const;

function StatCardUsageHint({
  cardTitle,
  lines,
}: {
  cardTitle: string;
  lines: readonly string[];
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`How to use the ${cardTitle} card`}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
        delay={150}
        render={<button type="button" />}
      >
        <InfoIcon aria-hidden className="size-3.5" />
      </TooltipTrigger>
      <TooltipPopup
        align="end"
        className="border-0 bg-transparent p-0 shadow-none"
        portalProps={{ className: "z-[200]" }}
        side="top"
        sideOffset={8}
      >
        <ChartTooltipCard
          className="max-w-[14rem]"
          footer={
            <ul className="list-disc space-y-1 pl-3.5 text-[11px] leading-snug">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          }
          title="How to use"
        />
      </TooltipPopup>
    </Tooltip>
  );
}

function StatCardHeader({
  icon: Icon,
  iconClassName,
  label,
  onTitleClick,
  titleAriaLabel,
}: {
  icon: LucideIcon;
  iconClassName?: string;
  label: string;
  onTitleClick?: () => void;
  titleAriaLabel?: string;
}) {
  const titleClass =
    "min-w-0 truncate text-xs text-muted-foreground underline-offset-2 transition-colors group-hover:underline group-hover:text-foreground focus-visible:outline-none focus-visible:underline focus-visible:text-foreground";

  return (
    <div className="flex items-start justify-between gap-2">
      {onTitleClick ? (
        <button
          aria-label={titleAriaLabel ?? label}
          className={cn(titleClass, "min-w-0 cursor-pointer text-start")}
          onClick={onTitleClick}
          type="button"
        >
          {label}
        </button>
      ) : (
        <span className={cn(titleClass, "min-w-0")}>{label}</span>
      )}
      <Icon
        aria-hidden
        className={cn(
          "size-4 shrink-0 text-muted-foreground opacity-80",
          iconClassName,
        )}
      />
    </div>
  );
}

function StatCardFooter({
  cardTitle,
  usageLines,
  children,
}: {
  cardTitle: string;
  usageLines: readonly string[];
  children: ReactNode;
}) {
  return (
    <div className={cn(FOOTER_ROW_CLASS, "justify-between gap-1")}>
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
        {children}
      </div>
      <StatCardUsageHint cardTitle={cardTitle} lines={usageLines} />
    </div>
  );
}

function StatSegmentSkeleton() {
  return (
    <div aria-hidden className={STAT_CARD_CLASS}>
      <Skeleton className="h-3 w-24 rounded-sm" />
      <Skeleton className="h-7 w-16 rounded-sm" />
      <Skeleton className={VISUAL_SLOT_CLASS} />
      <Skeleton className="h-5 w-28 rounded-sm" />
    </div>
  );
}

export function ActivityStatsCards({
  error,
  loading,
  onRetry,
  retrying,
  stats,
  statsTrends,
  filters,
  onFiltersChange,
}: ActivityStatsCardsProps) {
  if (error && !loading && !stats) {
    return (
      <TodoFloatingPanelShell
        className={STATS_PANEL_OUTER_CLASS}
        innerClassName={STATS_PANEL_INNER_CLASS}
      >
        <ActivityStatsErrorState
          message={error}
          onRetry={onRetry}
          retrying={retrying}
        />
      </TodoFloatingPanelShell>
    );
  }

  if (loading || !stats) {
    return (
      <TodoFloatingPanelShell
        className={STATS_PANEL_OUTER_CLASS}
        innerClassName={STATS_PANEL_INNER_CLASS}
      >
        <section
          aria-busy="true"
          aria-label="Loading activity statistics"
          className={STATS_GRID_CLASS}
        >
          {STAT_SKELETON_KEYS.map((skeletonKey) => (
            <StatSegmentSkeleton key={skeletonKey} />
          ))}
        </section>
      </TodoFloatingPanelShell>
    );
  }

  const trendReady = statsTrends !== null;
  const totalTrend = statsTrends?.total ?? EMPTY_TREND;
  const trendDayLabels = buildTrendDayLabels();
  const totalSpark = trendReady ? summarizeSparklineTrend(totalTrend) : null;
  const weekDelta = formatSignedPercent(totalSpark?.changePercent ?? null);

  const kindSegments = activityKindDistributionSegments(stats);
  const statusSegments = activityStatusDistributionSegments(stats);
  const prioritySegments = activityPriorityDistributionSegments(stats);
  const highUrgent = activityHighUrgentCount(stats);

  const toggleKind = (kind: TodoActivityKind) => {
    onFiltersChange({
      ...filters,
      kind: filters.kind === kind ? null : kind,
    });
  };

  const toggleStatus = (status: TodoStatus) => {
    onFiltersChange({
      ...filters,
      status: filters.status === status ? null : status,
    });
  };

  const togglePriority = (priority: TodoPriority) => {
    onFiltersChange({
      ...filters,
      priority: filters.priority === priority ? null : priority,
    });
  };

  return (
    <TodoFloatingPanelShell
      className={STATS_PANEL_OUTER_CLASS}
      innerClassName={STATS_PANEL_INNER_CLASS}
    >
      <ul aria-label="Activity summary statistics" className={STATS_GRID_CLASS}>
        <li className="min-w-0 overflow-visible">
          <div className={STAT_CARD_CLASS}>
            <StatCardHeader
              icon={LayersIcon}
              label="Total"
              onTitleClick={() => onFiltersChange(EMPTY_ACTIVITY_FILTERS)}
              titleAriaLabel="Total events. Clear action, status, and priority filters."
            />
            <p className={STAT_VALUE_CLASS}>
              {formatIntegerCount(stats.total)}
            </p>
            <div className={VISUAL_SLOT_CLASS}>
              <Sparkline
                animate={false}
                className="h-12 w-full overflow-visible"
                color="var(--info)"
                curve="monotone"
                data={totalTrend}
                fill="dots"
                pointLabels={trendDayLabels}
                strokeWidth={1.25}
                tooltipIcon={ActivityIcon}
                tooltipIconClassName={STATUS_TEXT_CLASS.in_progress}
                tooltipTitle="Total events"
                tooltipValueLabel="events"
                variant="area"
              />
            </div>
            <StatCardFooter
              cardTitle="Total"
              usageLines={STAT_CARD_USAGE.total}
            >
              <Badge
                className="shrink-0 tabular-nums"
                size="sm"
                variant={
                  totalSpark?.direction === "rising"
                    ? "success"
                    : totalSpark?.direction === "falling"
                      ? "error"
                      : "secondary"
                }
              >
                {trendReady ? weekDelta : "—"}
              </Badge>
              <span className="truncate text-muted-foreground text-xs">
                vs prior 7 days
              </span>
            </StatCardFooter>
          </div>
        </li>

        <li className="min-w-0 overflow-visible">
          <div className={STAT_CARD_CLASS}>
            <StatCardHeader
              icon={ChartNoAxesColumnIncreasingIcon}
              label="Action"
              onTitleClick={() => toggleKind("updated")}
              titleAriaLabel="Action types. Filter updated events."
            />
            <p className={STAT_VALUE_CLASS}>
              {formatIntegerCount(stats.updated)}
            </p>
            <div className={VISUAL_SLOT_CLASS}>
              <ActivityKindDistributionBar
                onSegmentClick={toggleKind}
                segments={kindSegments}
                total={stats.total}
              />
            </div>
            <StatCardFooter
              cardTitle="Action"
              usageLines={STAT_CARD_USAGE.action}
            >
              <span className="truncate text-muted-foreground text-xs">
                {formatIntegerCount(stats.created)} created
              </span>
            </StatCardFooter>
          </div>
        </li>

        <li className="min-w-0 overflow-visible">
          <div className={STAT_CARD_CLASS}>
            <StatCardHeader
              icon={SignalHighIcon}
              label="Priority"
              onTitleClick={() => {
                const next =
                  filters.priority === "high" ? null : ("high" as const);
                onFiltersChange({ ...filters, priority: next });
              }}
              titleAriaLabel="Priority on activity. Filter high priority events."
            />
            <p className={STAT_VALUE_CLASS}>{formatIntegerCount(highUrgent)}</p>
            <div className={VISUAL_SLOT_CLASS}>
              <ActivityPriorityDistributionBar
                onSegmentClick={togglePriority}
                segments={prioritySegments}
                total={stats.total}
              />
            </div>
            <StatCardFooter
              cardTitle="Priority"
              usageLines={STAT_CARD_USAGE.priority}
            >
              <span className="truncate text-muted-foreground text-xs">
                High &amp; urgent
              </span>
            </StatCardFooter>
          </div>
        </li>

        <li className="min-w-0 overflow-visible">
          <div className={STAT_CARD_CLASS}>
            <StatCardHeader
              icon={LayersIcon}
              label="Status"
              onTitleClick={() => toggleStatus("done")}
              titleAriaLabel="Status on activity. Filter done-related events."
            />
            <p className={STAT_VALUE_CLASS}>
              {formatIntegerCount(stats.byStatus.done)}
            </p>
            <div className={VISUAL_SLOT_CLASS}>
              <ActivityStatusDistributionBar
                onSegmentClick={toggleStatus}
                segments={statusSegments}
                total={stats.total}
              />
            </div>
            <StatCardFooter
              cardTitle="Status"
              usageLines={STAT_CARD_USAGE.status}
            >
              <span className="truncate text-muted-foreground text-xs">
                Done-related events
              </span>
            </StatCardFooter>
          </div>
        </li>
      </ul>
    </TodoFloatingPanelShell>
  );
}
