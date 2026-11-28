"use client";

import type { LucideIcon } from "lucide-react";
import {
  AlarmClockIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CalendarIcon,
  CalendarX2Icon,
  ChartNoAxesColumnIncreasingIcon,
  InfoIcon,
  LayersIcon,
  RotateCcwIcon,
  SignalHighIcon,
  SignalIcon,
  SignalLowIcon,
  SignalMediumIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/ui/sparkline";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import { PRIORITY_TEXT_CLASS, STATUS_TEXT_CLASS } from "@/lib/workflow-colors";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import { TODO_STATS_TREND_DAYS } from "@/modules/todo/domain/todo.constants.stats";
import type {
  TodoPriority,
  TodoStats,
  TodoStatsTrends,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { TODO_LIST_PRIORITY_BAND } from "@/modules/todo/domain/todo-list-priority-band";
import type { TodoStatsDeadlineKey } from "@/modules/todo/domain/todo-list-stats";
import {
  deadlineDistributionSegments,
  priorityDistributionSegments,
  statusDistributionSegments,
  todoCompletionPercent,
  todoHighUrgentCount,
  todoOverdueShareOfPending,
  todoPendingCount,
} from "@/modules/todo/domain/todo-list-stats";
import {
  formatSignedPercent,
  summarizeSparklineTrend,
} from "@/modules/todo/domain/todo-stats";
import { buildTrendDayLabels } from "@/modules/todo/domain/todo-stats-trend-labels";
import { TodoFloatingPanelShell } from "@/modules/todo/presentation/components/todo-floating-panel-shell";
import {
  TodoDeadlineDistributionBar,
  TodoPriorityDistributionBar,
  TodoStatusDistributionBar,
} from "@/modules/todo/presentation/components/todo-stats-distribution-bars";
import { STATUS_DISTRIBUTION_CLASS } from "@/modules/todo/presentation/constants/todo-stats-visuals";
import { useTodoListStore } from "@/modules/todo/presentation/hooks/use-todo-list-store";

const OVERVIEW_STATS_GRID_CLASS =
  "grid w-full shrink-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4";

type OverviewTodoStatsCardsProps = {
  error?: string | null;
  loading?: boolean;
  onRetry?: () => void;
  retrying?: boolean;
  stats: TodoStats | null;
  statsTrends?: TodoStatsTrends | null;
};

const STAT_CARD_BASE_CLASS =
  "group flex w-full min-w-0 flex-col gap-2.5 text-start";

const STAT_CARD_CLASS = cn(STAT_CARD_BASE_CLASS, "bg-card px-3 py-3 sm:px-4");

const STAT_CARD_IN_SHELL_CLASS = cn(STAT_CARD_BASE_CLASS, "bg-transparent p-0");

const STAT_CARD_SHELL_INNER_CLASS =
  "w-full overflow-visible px-4 py-4 sm:px-5 sm:py-5";

const STAT_VALUE_CLASS =
  "text-lg font-semibold tabular-nums leading-none tracking-tight sm:text-xl";

const STAT_VALUE_MUTED_CLASS = "text-sm font-normal text-muted-foreground";

const VISUAL_SLOT_CLASS =
  "h-10 w-full shrink-0 overflow-visible [&_[data-slot=sparkline]]:overflow-visible";

const BREAKDOWN_LIST_CLASS = "flex flex-col gap-0.5 pt-0.5";

const STATS_PANEL_INNER_CLASS = "overflow-visible pb-2 [clip-path:none]";

const STATS_PANEL_OUTER_CLASS = "relative z-20 overflow-visible";

const PRIORITY_SIGNAL_ICON: Record<TodoPriority, LucideIcon> = {
  none: SignalIcon,
  low: SignalLowIcon,
  medium: SignalMediumIcon,
  high: SignalHighIcon,
  urgent: SignalHighIcon,
};

const DEADLINE_ROW_ICON: Record<TodoStatsDeadlineKey, LucideIcon> = {
  overdue: AlarmClockIcon,
  dueToday: CalendarIcon,
  dueNext7Days: CalendarDaysIcon,
  dueLater: CalendarIcon,
  noDueDate: CalendarX2Icon,
};

const DEADLINE_ROW_ICON_CLASS: Record<TodoStatsDeadlineKey, string> = {
  overdue: PRIORITY_TEXT_CLASS.urgent,
  dueToday: PRIORITY_TEXT_CLASS.medium,
  dueNext7Days: STATUS_TEXT_CLASS.in_progress,
  dueLater: "text-muted-foreground",
  noDueDate: "text-muted-foreground",
};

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
    "Open tasks grouped by due date.",
    "Overdue counts unfinished work before today.",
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
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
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
  inOwnShell,
}: {
  children: ReactNode;
  className?: string;
  inOwnShell?: boolean;
}) {
  return (
    <div
      className={cn(
        inOwnShell ? STAT_CARD_IN_SHELL_CLASS : STAT_CARD_CLASS,
        inOwnShell && "h-full min-h-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

function OverviewStatCardCell({ children }: { children: ReactNode }) {
  return (
    <li className="flex min-w-0 list-none">
      <TodoFloatingPanelShell
        className="flex h-full w-full min-w-0 flex-1"
        innerClassName={cn(STAT_CARD_SHELL_INNER_CLASS, "flex h-full flex-col")}
      >
        {children}
      </TodoFloatingPanelShell>
    </li>
  );
}

function OverviewTodoStatsGrid({
  ariaBusy,
  ariaLabel,
  children,
}: {
  ariaBusy?: boolean;
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <ul
      aria-busy={ariaBusy ? true : undefined}
      aria-label={ariaLabel}
      className={cn("list-none", OVERVIEW_STATS_GRID_CLASS)}
    >
      {children}
    </ul>
  );
}

function StatCardHeader({
  icon: Icon,
  iconClassName,
  label,
  onTitleClick,
  titleAriaLabel,
  usageLines,
}: {
  icon: LucideIcon;
  iconClassName?: string;
  label: string;
  onTitleClick?: () => void;
  titleAriaLabel?: string;
  usageLines?: readonly string[];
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
      <div className="flex shrink-0 items-center gap-0.5">
        {usageLines ? (
          <StatCardUsageHint cardTitle={label} lines={usageLines} />
        ) : null}
        <Icon
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-muted-foreground opacity-80",
            iconClassName,
          )}
        />
      </div>
    </div>
  );
}

function StatBreakdownRow({
  count,
  label,
  leading,
  onClick,
}: {
  count: number;
  label: string;
  leading?: ReactNode;
  onClick?: () => void;
}) {
  const rowClass =
    "flex min-w-0 items-center gap-2 rounded-sm py-0.5 text-xs leading-tight";

  const content = (
    <>
      {leading ? (
        <span className="flex w-4 shrink-0 justify-center">{leading}</span>
      ) : null}
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        {label}
      </span>
      <span className="shrink-0 tabular-nums text-foreground">
        {formatIntegerCount(count)}
      </span>
    </>
  );

  if (onClick) {
    return (
      <li className="min-w-0">
        <button
          className={cn(
            rowClass,
            "w-full cursor-pointer text-start transition-colors hover:bg-muted/40",
          )}
          onClick={onClick}
          type="button"
        >
          {content}
        </button>
      </li>
    );
  }

  return <li className={cn(rowClass, "min-w-0")}>{content}</li>;
}

function StatSegmentSkeleton() {
  return (
    <div aria-hidden className="flex w-full flex-col gap-2.5">
      <Skeleton className="h-3 w-24 rounded-sm" />
      <Skeleton className="h-7 w-20 rounded-sm" />
      <Skeleton className={VISUAL_SLOT_CLASS} />
      <div className="flex flex-1 flex-col gap-1.5">
        {(
          [
            "overview-stat-row-a",
            "overview-stat-row-b",
            "overview-stat-row-c",
            "overview-stat-row-d",
            "overview-stat-row-e",
          ] as const
        ).map((rowKey) => (
          <Skeleton className="h-3.5 w-full rounded-sm" key={rowKey} />
        ))}
      </div>
      <Skeleton className="h-4 w-32 rounded-sm" />
    </div>
  );
}

export function OverviewTodoStatsCards({
  error,
  loading,
  onRetry,
  retrying,
  stats,
  statsTrends,
}: OverviewTodoStatsCardsProps) {
  const inOwnShell = true;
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
      <OverviewTodoStatsGrid ariaBusy ariaLabel="Loading todo statistics">
        {STAT_SKELETON_KEYS.map((skeletonKey) => (
          <OverviewStatCardCell key={skeletonKey}>
            <StatCardFrame inOwnShell={inOwnShell}>
              <StatSegmentSkeleton />
            </StatCardFrame>
          </OverviewStatCardCell>
        ))}
      </OverviewTodoStatsGrid>
    );
  }

  const trendReady = statsTrends !== null;
  const totalTrend = statsTrends?.total ?? EMPTY_TREND;
  const trendDayLabels = buildTrendDayLabels();

  const totalSpark = trendReady ? summarizeSparklineTrend(totalTrend) : null;
  const weekDelta = formatSignedPercent(totalSpark?.changePercent ?? null);

  const completionPercent = todoCompletionPercent(stats);
  const pendingCount = todoPendingCount(stats);
  const highUrgent = todoHighUrgentCount(stats);
  const overduePendingShare = todoOverdueShareOfPending(stats);

  const statusSegments = statusDistributionSegments(stats);
  const prioritySegments = priorityDistributionSegments(stats);
  const deadlineSegments = deadlineDistributionSegments(stats);
  const deadlineTotal = Math.max(pendingCount, 1);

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
    <OverviewTodoStatsGrid ariaLabel="Overview todo statistics">
      <OverviewStatCardCell>
        <StatCardFrame inOwnShell={inOwnShell}>
          <StatCardHeader
            icon={LayersIcon}
            label="Total todos"
            onTitleClick={() => clearListFilters()}
            titleAriaLabel="Total todos. Reset all table filters."
            usageLines={STAT_CARD_USAGE.total}
          />
          <p className={STAT_VALUE_CLASS}>{formatIntegerCount(stats.total)}</p>
          <div className={VISUAL_SLOT_CLASS}>
            <Sparkline
              animate={false}
              className="h-10 w-full overflow-visible"
              color="var(--muted-foreground)"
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
          {trendReady ? (
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {weekDelta} vs prior 7 days
            </p>
          ) : null}
          <ul className={BREAKDOWN_LIST_CLASS}>
            <StatBreakdownRow count={pendingCount} label="Pending" />
            <StatBreakdownRow count={stats.done} label="Completed" />
            <StatBreakdownRow count={stats.cancelled} label="Cancelled" />
          </ul>
        </StatCardFrame>
      </OverviewStatCardCell>

      <OverviewStatCardCell>
        <StatCardFrame inOwnShell={inOwnShell}>
          <StatCardHeader
            icon={ChartNoAxesColumnIncreasingIcon}
            label="Task progress"
            onTitleClick={toggleDoneMetric}
            titleAriaLabel={`Task progress. Filter completed tasks (${completionPercent}%).`}
            usageLines={STAT_CARD_USAGE.progress}
          />
          <p className={STAT_VALUE_CLASS}>
            {completionPercent}%
            <span className={cn(STAT_VALUE_MUTED_CLASS, "ml-1.5")}>
              completed
            </span>
          </p>
          <div className={VISUAL_SLOT_CLASS}>
            <TodoStatusDistributionBar
              activeFilter={statusFilter}
              onSegmentClick={toggleStatus}
              segments={statusSegments}
              total={stats.total}
            />
          </div>
          <ul className={BREAKDOWN_LIST_CLASS}>
            {statusSegments.map((segment) => {
              const status = segment.filterValue as TodoStatus;
              return (
                <StatBreakdownRow
                  count={segment.count}
                  key={segment.key}
                  label={STATUS_LABELS[status]}
                  leading={
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        STATUS_DISTRIBUTION_CLASS[
                          segment.key as keyof typeof STATUS_DISTRIBUTION_CLASS
                        ],
                      )}
                    />
                  }
                  onClick={() => toggleStatus(status)}
                />
              );
            })}
          </ul>
        </StatCardFrame>
      </OverviewStatCardCell>

      <OverviewStatCardCell>
        <StatCardFrame inOwnShell={inOwnShell}>
          <StatCardHeader
            icon={SignalHighIcon}
            label="Priority"
            onTitleClick={toggleHighUrgentMetric}
            titleAriaLabel={`Priority. Filter high and urgent tasks (${formatIntegerCount(highUrgent)}).`}
            usageLines={STAT_CARD_USAGE.priority}
          />
          <p className={STAT_VALUE_CLASS}>
            <span className={PRIORITY_TEXT_CLASS.high}>
              {formatIntegerCount(highUrgent)}
            </span>
            <span className={cn(STAT_VALUE_MUTED_CLASS, "ml-1.5")}>
              high / urgent
            </span>
          </p>
          <div className={VISUAL_SLOT_CLASS}>
            <TodoPriorityDistributionBar
              activeFilter={activePriorityFilter}
              onSegmentClick={togglePriority}
              segments={prioritySegments}
              total={stats.total}
            />
          </div>
          <ul className={BREAKDOWN_LIST_CLASS}>
            {prioritySegments.map((segment) => {
              const priority = segment.filterValue as TodoPriority;
              const PriorityIcon = PRIORITY_SIGNAL_ICON[priority];
              return (
                <StatBreakdownRow
                  count={segment.count}
                  key={segment.key}
                  label={PRIORITY_LABELS[priority]}
                  leading={
                    <PriorityIcon
                      aria-hidden
                      className={cn(
                        "size-3.5",
                        PRIORITY_TEXT_CLASS[priority],
                        priority === "none" && "opacity-50",
                      )}
                    />
                  }
                  onClick={() => togglePriority(priority)}
                />
              );
            })}
          </ul>
        </StatCardFrame>
      </OverviewStatCardCell>

      <OverviewStatCardCell>
        <StatCardFrame inOwnShell={inOwnShell}>
          <StatCardHeader
            icon={CalendarClockIcon}
            iconClassName={PRIORITY_TEXT_CLASS.urgent}
            label="Deadline overview"
            onTitleClick={toggleOverdueFilter}
            titleAriaLabel="Deadline overview. Toggle overdue table filter."
            usageLines={STAT_CARD_USAGE.overdue}
          />
          <p className={STAT_VALUE_CLASS}>
            <span className={PRIORITY_TEXT_CLASS.urgent}>
              {formatIntegerCount(stats.overdue)}
            </span>
            <span className={cn(STAT_VALUE_MUTED_CLASS, "ml-1.5")}>
              overdue
            </span>
          </p>
          <div className={VISUAL_SLOT_CLASS}>
            <TodoDeadlineDistributionBar
              segments={deadlineSegments}
              total={deadlineTotal}
            />
          </div>
          <ul className={BREAKDOWN_LIST_CLASS}>
            {deadlineSegments.map((segment) => {
              const RowIcon = DEADLINE_ROW_ICON[segment.key];
              return (
                <StatBreakdownRow
                  count={segment.count}
                  key={segment.key}
                  label={segment.label}
                  leading={
                    <RowIcon
                      aria-hidden
                      className={cn(
                        "size-3.5",
                        DEADLINE_ROW_ICON_CLASS[segment.key],
                      )}
                    />
                  }
                />
              );
            })}
          </ul>
          <p className="truncate text-[11px] text-muted-foreground">
            {overduePendingShare !== null
              ? `${overduePendingShare}% of pending tasks are overdue`
              : "No pending tasks"}
          </p>
        </StatCardFrame>
      </OverviewStatCardCell>
    </OverviewTodoStatsGrid>
  );
}
