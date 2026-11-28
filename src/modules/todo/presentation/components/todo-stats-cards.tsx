"use client";

import type { LucideIcon } from "lucide-react";
import {
  AlarmClockIcon,
  ChartNoAxesColumnIncreasingIcon,
  InfoIcon,
  LayersIcon,
  RotateCcwIcon,
  SignalHighIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/ui/sparkline";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import { PRIORITY_TEXT_CLASS, STATUS_TEXT_CLASS } from "@/lib/workflow-colors";
import { TODO_STATS_TREND_DAYS } from "@/modules/todo/domain/todo.constants.stats";
import type {
  TodoPriority,
  TodoStats,
  TodoStatsTrends,
  TodoStatus,
} from "../../domain/todo.types";
import { TODO_LIST_PRIORITY_BAND } from "../../domain/todo-list-priority-band";
import {
  priorityDistributionSegments,
  statusDistributionSegments,
  todoCompletionPercent,
  todoHighUrgentCount,
  todoOverdueShareOfPending,
} from "../../domain/todo-list-stats";
import {
  formatSignedPercent,
  summarizeSparklineTrend,
} from "../../domain/todo-stats";
import { buildTrendDayLabels } from "../../domain/todo-stats-trend-labels";
import { useTodoListStore } from "../hooks/use-todo-list-store";
import { TodoFloatingPanelShell } from "./todo-floating-panel-shell";
import {
  TodoPriorityDistributionBar,
  TodoStatusDistributionBar,
} from "./todo-stats-distribution-bars";

type TodoStatsCardsProps = {
  error?: string | null;
  loading?: boolean;
  onRetry?: () => void;
  retrying?: boolean;
  stats: TodoStats | null;
  statsTrends?: TodoStatsTrends | null;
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
  "todo-stat-total",
  "todo-stat-progress",
  "todo-stat-priority",
  "todo-stat-overdue",
] as const;

const STAT_CARD_USAGE = {
  total: [
    "Active (non-archived) todo count and 14-day trend.",
    "Hover the chart for daily totals.",
    "Click the underlined title to reset all table filters.",
  ],
  progress: [
    "Completion rate and status mix across all workflows.",
    "Click the title to filter completed (Done) tasks.",
    "Click a colored segment to filter that status; click again to clear.",
  ],
  priority: [
    "High + urgent count and priority distribution.",
    "Click the title to filter high and urgent together.",
    "Click a segment to filter one priority; click again to clear.",
  ],
  overdue: [
    "Unfinished tasks past their due date.",
    "Hover the chart for the overdue count each day.",
    "Click the title to toggle the overdue table filter.",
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

function StatCardFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn(STAT_CARD_CLASS, className)}>{children}</div>;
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

export function TodoStatsCards({
  error,
  loading,
  onRetry,
  retrying,
  stats,
  statsTrends,
}: TodoStatsCardsProps) {
  const statusFilter = useTodoListStore((state) => state.statusFilter);
  const priorityFilter = useTodoListStore((state) => state.priorityFilter);
  const priorityBandFilter = useTodoListStore(
    (state) => state.priorityBandFilter,
  );
  const setStatusFilter = useTodoListStore((state) => state.setStatusFilter);
  const setPriorityFilter = useTodoListStore(
    (state) => state.setPriorityFilter,
  );
  const setPriorityBandFilter = useTodoListStore(
    (state) => state.setPriorityBandFilter,
  );
  const toggleOverdueFilter = useTodoListStore(
    (state) => state.toggleOverdueFilter,
  );
  const clearListFilters = useTodoListStore((state) => state.clearListFilters);

  if (error && !loading && !stats) {
    return (
      <TodoFloatingPanelShell
        className={STATS_PANEL_OUTER_CLASS}
        innerClassName={STATS_PANEL_INNER_CLASS}
      >
        <div className="flex flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" role="alert">
            {error}
          </p>
          {onRetry ? (
            <Button
              disabled={retrying}
              loading={retrying}
              onClick={onRetry}
              size="sm"
              variant="outline"
            >
              <RotateCcwIcon aria-hidden className="size-4" />
              Retry
            </Button>
          ) : null}
        </div>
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
          aria-label="Loading todo statistics"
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
  const overdueTrend = statsTrends?.overdue ?? EMPTY_TREND;
  const trendDayLabels = buildTrendDayLabels();

  const totalSpark = trendReady ? summarizeSparklineTrend(totalTrend) : null;
  const weekDelta = formatSignedPercent(totalSpark?.changePercent ?? null);

  const completionPercent = todoCompletionPercent(stats);
  const highUrgent = todoHighUrgentCount(stats);
  const overduePendingShare = todoOverdueShareOfPending(stats);

  const statusSegments = statusDistributionSegments(stats);
  const prioritySegments = priorityDistributionSegments(stats);

  const activePriorityFilter =
    priorityBandFilter === TODO_LIST_PRIORITY_BAND.highUrgent
      ? (["high", "urgent"] as const)
      : priorityFilter;

  const toggleStatus = (status: TodoStatus) => {
    setStatusFilter(statusFilter === status ? null : status);
  };

  const togglePriority = (priority: TodoPriority) => {
    setPriorityFilter(priorityFilter === priority ? null : priority);
  };

  const toggleDoneMetric = () => {
    toggleStatus("done");
  };

  const toggleHighUrgentMetric = () => {
    const active = priorityBandFilter === TODO_LIST_PRIORITY_BAND.highUrgent;
    setPriorityBandFilter(active ? null : TODO_LIST_PRIORITY_BAND.highUrgent);
  };

  return (
    <TodoFloatingPanelShell
      className={STATS_PANEL_OUTER_CLASS}
      innerClassName={STATS_PANEL_INNER_CLASS}
    >
      <ul
        aria-label="Todo list summary statistics"
        className={STATS_GRID_CLASS}
      >
        <li className="min-w-0 overflow-visible">
          <StatCardFrame>
            <StatCardHeader
              icon={LayersIcon}
              label="Total todos"
              onTitleClick={() => clearListFilters()}
              titleAriaLabel="Total todos. Reset all table filters."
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
                tooltipIcon={LayersIcon}
                tooltipIconClassName={STATUS_TEXT_CLASS.in_progress}
                tooltipTitle="Total todos"
                tooltipValueLabel="active"
                variant="area"
              />
            </div>
            <StatCardFooter
              cardTitle="Total todos"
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
          </StatCardFrame>
        </li>

        <li className="min-w-0 overflow-visible">
          <StatCardFrame>
            <StatCardHeader
              icon={ChartNoAxesColumnIncreasingIcon}
              label="Task progress"
              onTitleClick={toggleDoneMetric}
              titleAriaLabel={`Task progress. Filter completed tasks (${completionPercent}%).`}
            />
            <p className={STAT_VALUE_CLASS}>{completionPercent}%</p>
            <div className={VISUAL_SLOT_CLASS}>
              <TodoStatusDistributionBar
                activeFilter={statusFilter}
                onSegmentClick={toggleStatus}
                segments={statusSegments}
                total={stats.total}
              />
            </div>
            <StatCardFooter
              cardTitle="Task progress"
              usageLines={STAT_CARD_USAGE.progress}
            >
              <span className="truncate text-muted-foreground text-xs">
                {formatIntegerCount(stats.done)} completed
              </span>
            </StatCardFooter>
          </StatCardFrame>
        </li>

        <li className="min-w-0 overflow-visible">
          <StatCardFrame>
            <StatCardHeader
              icon={SignalHighIcon}
              label="Priority"
              onTitleClick={toggleHighUrgentMetric}
              titleAriaLabel={`Priority. Filter high and urgent tasks (${formatIntegerCount(highUrgent)}).`}
            />
            <p className={STAT_VALUE_CLASS}>{formatIntegerCount(highUrgent)}</p>
            <div className={VISUAL_SLOT_CLASS}>
              <TodoPriorityDistributionBar
                activeFilter={activePriorityFilter}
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
          </StatCardFrame>
        </li>

        <li className="min-w-0 overflow-visible">
          <StatCardFrame>
            <StatCardHeader
              icon={AlarmClockIcon}
              iconClassName={PRIORITY_TEXT_CLASS.urgent}
              label="Overdue"
              onTitleClick={toggleOverdueFilter}
              titleAriaLabel="Overdue. Toggle overdue table filter."
            />
            <p className={cn(STAT_VALUE_CLASS, PRIORITY_TEXT_CLASS.urgent)}>
              {formatIntegerCount(stats.overdue)}
            </p>
            <div className={VISUAL_SLOT_CLASS}>
              <Sparkline
                animate={false}
                className="h-12 w-full overflow-visible"
                color="var(--destructive)"
                curve="monotone"
                data={overdueTrend}
                fill="dots"
                pointLabels={trendDayLabels}
                strokeWidth={1.25}
                tooltipIcon={AlarmClockIcon}
                tooltipIconClassName={PRIORITY_TEXT_CLASS.urgent}
                tooltipTitle="Overdue"
                tooltipValueLabel="overdue"
                variant="area"
              />
            </div>
            <StatCardFooter
              cardTitle="Overdue"
              usageLines={STAT_CARD_USAGE.overdue}
            >
              <span className="truncate text-muted-foreground text-xs">
                {overduePendingShare !== null
                  ? `${overduePendingShare}% of unfinished`
                  : "No unfinished tasks"}
              </span>
            </StatCardFooter>
          </StatCardFrame>
        </li>
      </ul>
    </TodoFloatingPanelShell>
  );
}
