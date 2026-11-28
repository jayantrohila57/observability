"use client";

import { InfoIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

import { ActivityHeatmap } from "@/components/ui/activity-heatmap";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { serializeActivityListQuery } from "@/modules/activity/application/activity-list-query-url";
import type {
  ActivityHeatmapBoard,
  ActivityHeatmapDay,
} from "@/modules/activity/domain/activity.types";
import {
  ACTIVITY_HEATMAP_TAB_DEFAULT,
  ACTIVITY_HEATMAP_TABS,
  ACTIVITY_HEATMAP_WEEKS_DEFAULT,
  type ActivityHeatmapTab,
  legendForTab,
  tabKpiLabel,
} from "@/modules/activity/domain/activity-heatmap-tabs";
import { client } from "@/orpc/client";

const TAB_LABELS: Record<ActivityHeatmapTab, string> = {
  actions: "Actions",
  priority: "Priority",
  status: "Status",
  overdue: "Overdue",
};

const WEEKS = ACTIVITY_HEATMAP_WEEKS_DEFAULT;

/** Static year for placeholder grid until client UTC year is set (no `new Date()` on render). */
const HEATMAP_PLACEHOLDER_YEAR = 2026;

function addUtcDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number) as [number, number, number];
  const next = new Date(Date.UTC(y, m - 1, d));
  next.setUTCDate(next.getUTCDate() + days);
  const year = next.getUTCFullYear();
  const month = String(next.getUTCMonth() + 1).padStart(2, "0");
  const day = String(next.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function eachDateKeyInYear(year: number): string[] {
  const keys: string[] = [];
  let cursor = `${year}-01-01`;
  const end = `${year}-12-31`;
  while (cursor <= end) {
    keys.push(cursor);
    cursor = addUtcDays(cursor, 1);
  }
  return keys;
}

function emptyHeatmapDay(date: string): ActivityHeatmapDay {
  return {
    date,
    total: 0,
    dominantKey: null,
    color: "var(--muted)",
    breakdown: [],
  };
}

function placeholderLegend(tab: ActivityHeatmapTab) {
  return [
    {
      key: "legend-empty",
      label: "None recorded",
      color: "var(--muted)",
    },
    ...legendForTab(tab),
  ];
}

function activityHref(date: string): string {
  const base = serializeActivityListQuery({
    debouncedSearch: "",
    kind: null,
    status: null,
    priority: null,
    dateRange: { from: date, to: date },
  });
  return `/activity${base ? `?${base}` : ""}`;
}

function todosHref(date: string): string {
  return `/todos?dueFrom=${date}&dueTo=${date}`;
}

function detailHref(tab: ActivityHeatmapTab, date: string): string {
  return tab === "overdue" ? todosHref(date) : activityHref(date);
}

function countNoun(tab: ActivityHeatmapTab): string {
  return tab === "overdue" ? "task-days" : "events";
}

function toUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function OverviewActivityHeatmapBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<ActivityHeatmapTab>(
    ACTIVITY_HEATMAP_TAB_DEFAULT,
  );
  const [board, setBoard] = useState<ActivityHeatmapBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clientCalendarYear, setClientCalendarYear] = useState<number | null>(
    null,
  );

  useLayoutEffect(() => {
    setClientCalendarYear(new Date().getUTCFullYear());
  }, []);

  const load = useCallback((nextTab: ActivityHeatmapTab) => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    void client.activity
      .heatmapBoard({ tab: nextTab, weeks: WEEKS })
      .then((data) => {
        if (!cancelled) {
          setBoard(data);
          setLoading(false);
        }
      })
      .catch((cause) => {
        if (!cancelled) {
          setLoading(false);
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load activity heatmap.",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => load(tab), [tab, load]);

  const displayBoard = board;

  const heatmapYear =
    board?.year ?? clientCalendarYear ?? HEATMAP_PLACEHOLDER_YEAR;
  const placeholderDays = useMemo(
    () => eachDateKeyInYear(heatmapYear).map(emptyHeatmapDay),
    [heatmapYear],
  );
  const boardDays = board?.days ?? placeholderDays;
  const legendItems = board?.legend ?? placeholderLegend(tab);
  const heatmapReady = board !== null && !loading;
  const heatmapGridLoading = loading && !board;
  const periodLabel = board?.periodLabel ?? `Jan – Dec ${heatmapYear}`;
  const kpiLabel = board?.kpiLabel ?? tabKpiLabel(tab);
  const kpiHeaderBusy = loading;

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-h-[2.85rem] min-w-0">
          <p
            aria-busy={kpiHeaderBusy}
            className={cn(
              "flex flex-wrap items-baseline gap-x-2 gap-y-0 transition-opacity duration-200",
              kpiHeaderBusy && "opacity-50",
            )}
          >
            <span
              className={cn(
                "font-semibold text-2xl text-foreground tabular-nums tracking-tight sm:text-3xl",
                !displayBoard && "text-muted-foreground",
              )}
            >
              {displayBoard ? formatNumber(displayBoard.kpiTotal) : "—"}
            </span>
            <span className="text-muted-foreground text-sm">{kpiLabel}</span>
            <span className="text-muted-foreground hidden text-xs sm:inline">
              · {periodLabel}
            </span>
          </p>
          <p
            className={cn(
              "text-muted-foreground mt-0.5 text-xs transition-opacity duration-200 sm:hidden",
              kpiHeaderBusy && "opacity-50",
            )}
          >
            {periodLabel}
          </p>
        </div>
        <div className="flex w-full min-w-0 items-center gap-1 sm:w-auto sm:justify-end">
          <div className="min-w-0 flex-1 sm:flex-none">
            <Tabs
              onValueChange={(value) => {
                if (
                  value &&
                  ACTIVITY_HEATMAP_TABS.includes(value as ActivityHeatmapTab)
                ) {
                  setTab(value as ActivityHeatmapTab);
                }
              }}
              value={tab}
            >
              <TabsList className="w-full sm:w-auto">
                {ACTIVITY_HEATMAP_TABS.map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {TAB_LABELS[value]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <Popover>
            <PopoverTrigger
              aria-label="How to read this heatmap"
              className="text-muted-foreground hover:text-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-muted/60"
            >
              <InfoIcon aria-hidden className="size-4" />
            </PopoverTrigger>
            <PopoverPopup
              align="end"
              className="max-w-sm text-sm"
              side="bottom"
            >
              <p className="font-medium text-foreground">Reading the heatmap</p>
              <ul className="text-muted-foreground mt-2 list-disc space-y-1.5 ps-4 text-xs leading-relaxed">
                <li>
                  One cell per UTC day
                  {displayBoard
                    ? `, Jan–Dec ${displayBoard.year}`
                    : ", full calendar year"}
                  .
                </li>
                <li>
                  <strong className="text-foreground font-medium">
                    {TAB_LABELS[tab]}
                  </strong>{" "}
                  tab sets what each color means (see legend below the grid).
                </li>
                <li>
                  <strong className="text-foreground font-medium">Hover</strong>{" "}
                  for the date, totals, and what happened that day.
                </li>
                <li>
                  <strong className="text-foreground font-medium">Click</strong>{" "}
                  to open {tab === "overdue" ? "Todos" : "Activity"} filtered to
                  that day.
                </li>
              </ul>
            </PopoverPopup>
          </Popover>
        </div>
      </div>

      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <div className="relative w-full min-w-0">
        <ActivityHeatmap
          boardDays={boardDays}
          categoricalTooltip="basic"
          cellHeight={4}
          cellWidth={6}
          className={cn(
            "w-full min-w-0 transition-opacity duration-200",
            loading && board && "pointer-events-none opacity-50",
          )}
          countNoun={countNoun(tab)}
          data={[]}
          fillWidth
          gap={2}
          gridLoading={heatmapGridLoading}
          legendItems={legendItems}
          legendLoading={heatmapGridLoading}
          monthGap={4}
          onCellClick={
            heatmapReady
              ? ({ date }) => {
                  router.push(detailHref(tab, toUtcDateKey(date)));
                }
              : undefined
          }
          showLegend
          showWeekLabels
        />
      </div>
    </div>
  );
}
