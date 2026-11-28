"use client";

import { RotateCcwIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/ui/sparkline";
import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import { TODO_STATS_TREND_DAYS } from "../../domain/todo.constants.stats";
import type { TodoStats, TodoStatsTrends } from "../../domain/todo.types";
import {
  formatSignedPercent,
  summarizeSparklineTrend,
  todoStatSharePercent,
} from "../../domain/todo-stats";
import { buildTrendDayLabels } from "../../domain/todo-stats-trend-labels";
import {
  TODO_STAT_KPI,
  type TodoStatKey,
  type TodoStatKpiConfig,
} from "../constants/todo-stats-kpi";
import { TodoFloatingPanelShell } from "./todo-floating-panel-shell";

type TodoStatsCardsProps = {
  error?: string | null;
  loading?: boolean;
  onRetry?: () => void;
  retrying?: boolean;
  stats: TodoStats | null;
  statsTrends?: TodoStatsTrends | null;
};

const STATS_GRID_CLASS =
  "grid shrink-0 grid-cols-2 gap-px bg-border md:grid-cols-3 xl:grid-cols-5";

/** Fixed rhythm so skeleton ↔ loaded cards and sparkline mount do not shift layout. */
const STAT_SEGMENT_CLASS =
  "flex min-h-[7.5rem] min-w-0 flex-col justify-between gap-2 bg-card px-3 py-3.5 sm:px-4";

const STAT_HEADER_CLASS = "flex min-h-7 items-start justify-between gap-2";

const STAT_VALUE_CLASS =
  "min-w-[3.25rem] text-end text-lg font-semibold tabular-nums leading-none tracking-tight sm:min-w-[4rem] sm:text-xl";

const SPARKLINE_SLOT_CLASS = "h-10 w-full shrink-0 overflow-visible";

const KPI_ROW_CLASS = "flex h-5 min-w-0 items-center gap-2";

const EMPTY_TREND = Array.from(
  { length: TODO_STATS_TREND_DAYS },
  () => 0,
) as number[];

function trendForSegment(
  key: TodoStatKey,
  statsTrends: TodoStatsTrends | null | undefined,
): number[] {
  const series = statsTrends?.[key];
  if (!series || series.length === 0) {
    return EMPTY_TREND;
  }
  const points = series.map((value) => Number(value));
  if (!points.every((value) => Number.isFinite(value))) {
    return EMPTY_TREND;
  }
  return points;
}

function trendBadgeVariant(
  config: TodoStatKpiConfig,
  direction: ReturnType<typeof summarizeSparklineTrend>["direction"],
): "success" | "error" | "secondary" {
  if (config.invertSparklineDirection) {
    if (direction === "falling") {
      return "success";
    }
    if (direction === "rising") {
      return "error";
    }
    return "secondary";
  }
  if (direction === "rising") {
    return "success";
  }
  if (direction === "falling") {
    return "error";
  }
  return "secondary";
}

function StatSegment({
  amount,
  config,
  sharePercent,
  trend,
  trendDayLabels,
  trendReady,
}: {
  amount: number;
  config: TodoStatKpiConfig;
  sharePercent: number | null;
  trend: number[];
  trendDayLabels: string[];
  trendReady: boolean;
}) {
  const Icon = config.icon;
  const sparkSummary = trendReady
    ? summarizeSparklineTrend(trend, {
        invertDirectionLabels: config.invertSparklineDirection,
      })
    : null;

  const pillLabel = config.showShareOfTotal
    ? sharePercent !== null
      ? `${sharePercent}%`
      : "—"
    : formatSignedPercent(sparkSummary?.changePercent ?? null);

  const trendIsEmpty = trend.every((value) => value === 0);

  return (
    <div className={STAT_SEGMENT_CLASS} title={config.accessibilityHint}>
      <div className={STAT_HEADER_CLASS}>
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon
            aria-hidden
            className={cn("size-3.5 shrink-0", config.iconClassName)}
          />
          <span className="min-w-0 truncate text-xs text-muted-foreground">
            {config.label}
          </span>
        </div>
        <p className={STAT_VALUE_CLASS}>{formatIntegerCount(amount)}</p>
      </div>

      <div className={SPARKLINE_SLOT_CLASS}>
        <Sparkline
          animate={false}
          className={cn(
            "h-10 w-full",
            trendIsEmpty && trendReady && "opacity-45",
          )}
          color={config.sparklineColor}
          curve={config.sparklineCurve ?? "monotone"}
          data={trend}
          fill={config.sparklineFill ?? "gradient"}
          pointLabels={trendDayLabels}
          strokeWidth={1.25}
          tooltipIcon={Icon}
          tooltipIconClassName={config.iconClassName}
          tooltipTitle={config.label}
          tooltipValueLabel={config.trendTooltipValueLabel}
          variant={config.sparklineVariant ?? "area"}
        />
      </div>

      <div className={KPI_ROW_CLASS}>
        <Badge
          className="shrink-0 tabular-nums"
          size="sm"
          variant={
            sparkSummary
              ? trendBadgeVariant(config, sparkSummary.direction)
              : "secondary"
          }
        >
          {trendReady ? pillLabel : "—"}
        </Badge>
        <span className="min-w-0 truncate text-xs text-muted-foreground">
          {sparkSummary ? sparkSummary.directionLabel : "…"}
        </span>
      </div>
    </div>
  );
}

function StatSegmentSkeleton() {
  return (
    <div className={STAT_SEGMENT_CLASS} aria-hidden>
      <div className={STAT_HEADER_CLASS}>
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-3.5 rounded-sm" />
          <Skeleton className="h-3 w-20 rounded-sm" />
        </div>
        <Skeleton className="h-6 w-14 shrink-0 rounded-sm sm:h-7 sm:w-16" />
      </div>
      <Skeleton className={SPARKLINE_SLOT_CLASS} />
      <div className={KPI_ROW_CLASS}>
        <Skeleton className="h-5 w-12 shrink-0 rounded-sm" />
        <Skeleton className="h-3 w-14 rounded-sm" />
      </div>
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
  if (error && !loading && !stats) {
    return (
      <TodoFloatingPanelShell>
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
      <TodoFloatingPanelShell>
        <section
          aria-busy="true"
          aria-label="Loading todo statistics"
          className={STATS_GRID_CLASS}
        >
          {TODO_STAT_KPI.map((card) => (
            <StatSegmentSkeleton key={card.key} />
          ))}
        </section>
      </TodoFloatingPanelShell>
    );
  }

  const { total } = stats;
  const trendReady = statsTrends !== null;
  const trendDayLabels = buildTrendDayLabels();

  return (
    <TodoFloatingPanelShell>
      <ul
        aria-label="Todo statistics (all todos, 14-day sparkline)"
        className={STATS_GRID_CLASS}
      >
        {TODO_STAT_KPI.map((card) => (
          <li key={card.key} className="min-w-0">
            <StatSegment
              amount={stats[card.key]}
              config={card}
              sharePercent={
                card.showShareOfTotal
                  ? todoStatSharePercent(stats[card.key], total)
                  : null
              }
              trend={trendForSegment(card.key, statsTrends)}
              trendDayLabels={trendDayLabels}
              trendReady={trendReady}
            />
          </li>
        ))}
      </ul>
    </TodoFloatingPanelShell>
  );
}
