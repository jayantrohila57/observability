"use client";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  ActivityHeatmapDay,
  ActivityHeatmapLegendItem,
} from "@/modules/activity/domain/activity.types";

export interface ActivityDatum {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  value: number;
}

export interface ActivityHeatmapProps extends React.ComponentProps<"div"> {
  data: ActivityDatum[];
  /** Last day shown. Defaults to today. */
  endDate?: Date;
  /** Number of week columns. Ignored when `startDate` is set. */
  weeks?: number;
  /** First day shown. Overrides `weeks`. */
  startDate?: Date;
  /** Any CSS color. Levels are mixed from this and `--muted`. Defaults to chart-1. */
  color?: string;
  /**
   * Explicit color per level, from empty to most active.
   * Overrides `color`. Length sets the number of levels.
   */
  colors?: string[];
  /** How values map to levels. `sqrt` spreads out small values. */
  scale?: "linear" | "sqrt";
  /** Square cell fallback when `cellWidth` / `cellHeight` are omitted. */
  cellSize?: number;
  /** Cell width in px (week columns). */
  cellWidth?: number;
  /** Cell height in px (weekday rows). */
  cellHeight?: number;
  /** Gap between cells in px. */
  gap?: number;
  /** Extra space between month groups (week columns), in px. */
  monthGap?: number;
  valueFormatter?: (value: number) => string;
  /** Label for the value in the tooltip, e.g. "events". */
  unit?: string;
  showMonthLabels?: boolean;
  /** Which weekday labels to show along the left edge. */
  weekdayLabels?: "mwf" | "all" | "none";
  /** Show the UTC day-of-month under each week column. */
  showWeekLabels?: boolean;
  showLegend?: boolean;
  /** Scroll to the most recent weeks when the grid overflows. */
  scrollToEnd?: boolean;
  /** Grow cells so the week grid spans the container width. */
  fillWidth?: boolean;
  /** Cap cell width when `fillWidth` is on (square cells only). Falls back to `maxCellSize`. */
  maxCellWidth?: number;
  /** @deprecated Use `maxCellWidth`. */
  maxCellSize?: number;
  /** Replace the tooltip body. Return `null` to hide it for that cell. */
  renderTooltip?: (datum: { date: Date; value: number }) => React.ReactNode;
  onCellClick?: (datum: { date: Date; value: number }) => void;
  /** Categorical board mode (per-tab cube colours). */
  boardDays?: ActivityHeatmapDay[];
  legendItems?: ActivityHeatmapLegendItem[];
  selectedDate?: string | null;
  onSelectDate?: (dateKey: string) => void;
  emptyColor?: string;
  /** Tooltip count noun, e.g. tasks or events. */
  countNoun?: string;
  /** Categorical hover detail: basic summary vs full breakdown (dialog carries full detail). */
  categoricalTooltip?: "basic" | "full";
  /** Stable skeleton legend (avoids layout shift while board data loads). */
  legendLoading?: boolean;
  /** Same grid chrome as loaded data, with skeleton cells (no layout swap). */
  gridLoading?: boolean;
}

function categoricalLegendReservedHeight(itemCount: number): number {
  const rows = Math.max(1, Math.ceil(itemCount / 5));
  return 8 + rows * 22;
}

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const CELL_RADIUS = "rounded-[3px]";

type WeekColumn = {
  days: (Date | null)[];
  /** Sunday UTC for this column. */
  weekStart: Date;
};

const HEATMAP_WEEKDAY_SLOTS = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const;

function toKey(date: Date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function utcMidnightMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function dateKeyToUtcMs(key: string): number {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

function breakdownRowsForTooltip(
  boardCell: ActivityHeatmapDay | undefined,
  total: number,
) {
  if (!boardCell || total <= 0) {
    return [];
  }
  return [...boardCell.breakdown]
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
}

function buildUtcWeekColumns(startMs: number, endMs: number): WeekColumn[] {
  const startSunday = startMs - new Date(startMs).getUTCDay() * DAY;
  const columns: WeekColumn[] = [];

  for (let cursor = startSunday; cursor <= endMs; cursor += 7 * DAY) {
    const week: (Date | null)[] = [];
    for (let i = 0; i < 7; i++) {
      const t = cursor + i * DAY;
      week.push(t < startMs || t > endMs ? null : new Date(t));
    }
    columns.push({ days: week, weekStart: new Date(cursor) });
  }

  return columns.filter((column) => column.days.some((day) => day !== null));
}

function levelFor(
  value: number,
  max: number,
  levels: number,
  scale: "linear" | "sqrt",
) {
  if (value <= 0 || max <= 0) return 0;
  let t = value / max;
  if (scale === "sqrt") t = Math.sqrt(t);
  return Math.min(levels - 1, Math.max(1, Math.ceil(t * (levels - 1))));
}

function mixedColors(color: string, levels: number) {
  return Array.from({ length: levels }, (_, level) => {
    if (level === 0) return "var(--muted)";
    const pct = Math.round(25 + ((level - 1) / (levels - 2)) * 75);
    return `color-mix(in oklab, ${color} ${pct}%, var(--muted))`;
  });
}

function ActivityHeatmap({
  data,
  endDate,
  weeks = 52,
  startDate,
  color = "var(--chart-1)",
  colors,
  scale = "linear",
  cellSize = 12,
  cellWidth,
  cellHeight,
  gap = 3,
  monthGap = 4,
  valueFormatter = (value) => formatNumber(value),
  unit = "events",
  showMonthLabels = true,
  weekdayLabels = "all",
  showWeekLabels,
  showLegend = true,
  scrollToEnd = false,
  fillWidth = false,
  maxCellWidth,
  maxCellSize = 14,
  renderTooltip,
  onCellClick,
  boardDays,
  legendItems,
  selectedDate = null,
  onSelectDate,
  emptyColor = "var(--muted)",
  countNoun = "events",
  categoricalTooltip = "basic",
  legendLoading = false,
  gridLoading = false,
  className,
  ...props
}: ActivityHeatmapProps) {
  const baseCellWidth = cellWidth ?? cellSize;
  const baseCellHeight = cellHeight ?? cellSize;
  const widthCap = maxCellWidth ?? maxCellSize;
  const cellAspectW = baseCellWidth;
  const cellAspectH = baseCellHeight;
  const hasFixedAspect = cellAspectW !== cellAspectH;

  const isCategorical = boardDays !== undefined;
  const showWeekFooter = showWeekLabels ?? isCategorical;

  const { startTime, endTime } = React.useMemo(() => {
    if (boardDays && boardDays.length > 0) {
      const keys = boardDays.map((day) => day.date).sort();
      return {
        startTime: dateKeyToUtcMs(keys[0]),
        endTime: dateKeyToUtcMs(keys[keys.length - 1]),
      };
    }
    const endTime = endDate
      ? utcMidnightMs(endDate)
      : utcMidnightMs(new Date());
    const startTime = startDate
      ? utcMidnightMs(startDate)
      : endTime - (weeks * 7 - 1) * DAY;
    return { startTime, endTime };
  }, [boardDays, endDate, startDate, weeks]);

  const boardByDate = React.useMemo(
    () => new Map(boardDays?.map((day) => [day.date, day]) ?? []),
    [boardDays],
  );

  const values = React.useMemo(
    () => new Map(data.map((d) => [d.date, d.value])),
    [data],
  );
  const max = React.useMemo(
    () => data.reduce((acc, d) => Math.max(acc, d.value), 0),
    [data],
  );

  // Full weeks (Sun–Sat) in UTC; padding days outside the range stay visible but inert.
  const columns = React.useMemo(
    () => buildUtcWeekColumns(startTime, endTime),
    [startTime, endTime],
  );

  /** UTC month for a week column (prefers last in-range day when a week straddles months). */
  const monthRepresentative = React.useCallback((column: WeekColumn) => {
    const days = column.days.filter((d): d is Date => d !== null);
    if (days.length === 0) {
      return column.weekStart;
    }
    const firstOfMonth = days.find((d) => d.getUTCDate() === 1);
    if (firstOfMonth) {
      return firstOfMonth;
    }
    return days[days.length - 1];
  }, []);

  const { gridColumnTracks, weekIndexToGridColumn, monthGapCount } =
    React.useMemo(() => {
      type Track = { kind: "week"; weekIndex: number } | { kind: "month-gap" };
      const tracks: Track[] = [];
      const weekIndexToGridColumn: number[] = [];

      columns.forEach((column, weekIndex) => {
        if (weekIndex > 0 && monthGap > 0) {
          const prev = monthRepresentative(columns[weekIndex - 1]);
          const cur = monthRepresentative(column);
          if (
            prev.getUTCMonth() !== cur.getUTCMonth() ||
            prev.getUTCFullYear() !== cur.getUTCFullYear()
          ) {
            tracks.push({ kind: "month-gap" });
          }
        }
        tracks.push({ kind: "week", weekIndex });
      });

      tracks.forEach((track, index) => {
        if (track.kind === "week") {
          weekIndexToGridColumn[track.weekIndex] = index + 1;
        }
      });

      const monthGapCount = tracks.filter((t) => t.kind === "month-gap").length;
      return { gridColumnTracks: tracks, weekIndexToGridColumn, monthGapCount };
    }, [columns, monthGap, monthRepresentative]);

  const gridHostRef = React.useRef<HTMLDivElement>(null);
  const [filledCellWidth, setFilledCellWidth] = React.useState(baseCellWidth);

  const measureFilledCellWidth = React.useCallback(
    (node: HTMLElement) => {
      const columnCount = columns.length;
      if (columnCount <= 0) {
        return baseCellWidth;
      }
      let width = node.clientWidth;
      if (width <= 0) {
        let parent: HTMLElement | null = node.parentElement;
        while (parent && width <= 0) {
          width = parent.clientWidth;
          parent = parent.parentElement;
        }
      }
      if (width <= 0) {
        width = 920;
      }
      const next = Math.floor(
        (width -
          Math.max(0, columnCount - 1) * gap -
          monthGapCount * monthGap) /
          columnCount,
      );
      const limited =
        hasFixedAspect || !widthCap ? next : Math.min(widthCap, next);
      return Math.max(hasFixedAspect ? 3 : baseCellWidth, limited);
    },
    [
      baseCellWidth,
      columns.length,
      gap,
      hasFixedAspect,
      monthGap,
      monthGapCount,
      widthCap,
    ],
  );

  React.useLayoutEffect(() => {
    if (!fillWidth) {
      setFilledCellWidth(baseCellWidth);
      return;
    }
    const node = gridHostRef.current;
    if (!node) {
      return;
    }
    const apply = () => {
      setFilledCellWidth(measureFilledCellWidth(node));
    };
    apply();
    const frame = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(frame);
  }, [baseCellWidth, fillWidth, measureFilledCellWidth]);

  React.useEffect(() => {
    if (!fillWidth) {
      return;
    }
    const node = gridHostRef.current;
    if (!node) {
      return;
    }
    const update = () => {
      setFilledCellWidth(measureFilledCellWidth(node));
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [fillWidth, measureFilledCellWidth]);

  const resolvedCellWidth = fillWidth ? filledCellWidth : baseCellWidth;
  const resolvedCellHeight = Math.max(
    3,
    Math.round(resolvedCellWidth * (cellAspectH / cellAspectW)),
  );
  const resolvedScrollToEnd = fillWidth ? false : scrollToEnd;

  const gridTemplateColumns = React.useMemo(
    () =>
      gridColumnTracks
        .map((track) =>
          track.kind === "month-gap"
            ? `${monthGap}px`
            : fillWidth
              ? "minmax(0, 1fr)"
              : `${resolvedCellWidth}px`,
        )
        .join(" "),
    [gridColumnTracks, fillWidth, monthGap, resolvedCellWidth],
  );

  // One label per week column at month boundaries (GitHub-style), plus a terminal
  // label on the last column so the trailing weeks are not mistaken for a new month.
  const monthColumnLabels = React.useMemo(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      month: "short",
      timeZone: "UTC",
    });

    const rows: { index: number; label: string }[] = [];
    let lastLabeledIndex = -1;

    columns.forEach((column, index) => {
      const anchor = monthRepresentative(column);
      const month = anchor.getUTCMonth();
      const year = anchor.getUTCFullYear();
      let show = index === 0;

      if (index > 0) {
        const prev = monthRepresentative(columns[index - 1]);
        show = prev.getUTCMonth() !== month || prev.getUTCFullYear() !== year;
      }

      if (show) {
        rows.push({ index, label: formatter.format(anchor) });
        lastLabeledIndex = index;
      }
    });

    const lastIndex = columns.length - 1;
    if (lastIndex >= 0 && lastIndex - lastLabeledIndex >= 2) {
      const anchor = monthRepresentative(columns[lastIndex]);
      const label = formatter.format(anchor);
      const lastRow = rows[rows.length - 1];
      if (!lastRow || lastRow.label !== label || lastRow.index !== lastIndex) {
        rows.push({
          index: lastIndex,
          label,
        });
      }
    }

    return rows;
  }, [columns, monthRepresentative]);

  const palette = colors && colors.length > 1 ? colors : mixedColors(color, 5);
  const levels = palette.length;

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  const scrollRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const node = scrollRef.current;
    if (!node) {
      return;
    }
    node.scrollLeft = resolvedScrollToEnd ? node.scrollWidth : 0;
  }, [resolvedScrollToEnd]);

  const hasHeader = showMonthLabels;
  const hasWeekdays = weekdayLabels !== "none";
  const fontSize = Math.max(10, Math.min(12, resolvedCellHeight));
  const monthRowHeight = Math.max(16, fontSize + 4);
  const weekRowHeight = Math.max(12, fontSize + 2);
  const dayRowOffset = 2;
  const weekLabelRow = dayRowOffset + 7;
  const bodyRowTemplate = `repeat(7, ${resolvedCellHeight}px)${
    showWeekFooter ? ` ${weekRowHeight}px` : ""
  }`;
  const weekdayGutterClass =
    weekdayLabels === "all" ? "min-w-[2.75rem]" : "w-[2.25rem]";
  const gridBodyHeight =
    (hasHeader ? monthRowHeight : 0) +
    7 * resolvedCellHeight +
    7 * gap +
    (showWeekFooter ? weekRowHeight : 0);
  const legendReserved =
    (isCategorical && legendItems && legendItems.length > 0) || showLegend;
  const categoricalLegendCount = legendItems?.length ?? 0;
  const categoricalLegendMin = legendReserved
    ? categoricalLegendReservedHeight(
        legendLoading
          ? Math.max(categoricalLegendCount, 1)
          : categoricalLegendCount,
      )
    : 0;

  const reservedMinHeight = gridBodyHeight + categoricalLegendMin + 8;

  return (
    <div
      data-slot="activity-heatmap"
      {...props}
      aria-busy={gridLoading || legendLoading ? true : props["aria-busy"]}
      className={cn("flex min-w-0 flex-col gap-2 text-xs", className)}
      style={{ ...props.style, minHeight: reservedMinHeight }}
    >
      <div className="flex min-w-0 w-full items-start gap-1">
        {hasWeekdays ? (
          <div
            aria-hidden
            className={cn(
              "grid shrink-0 justify-items-end",
              weekdayGutterClass,
            )}
            style={{
              gap,
              gridTemplateRows: `${hasHeader ? `${monthRowHeight}px` : "0px"} ${bodyRowTemplate}`,
            }}
          >
            <div />
            {WEEKDAYS.map((day, index) => (
              <div
                key={day}
                className="text-muted-foreground flex w-full items-center justify-end leading-none whitespace-nowrap"
                style={{
                  fontSize,
                  height: resolvedCellHeight,
                }}
              >
                {gridLoading
                  ? ""
                  : weekdayLabels === "all"
                    ? day
                    : weekdayLabels === "mwf" && index % 2 === 1
                      ? day
                      : ""}
              </div>
            ))}
            {showWeekFooter ? <div aria-hidden /> : null}
          </div>
        ) : null}
        <div
          ref={(node) => {
            scrollRef.current = node;
            gridHostRef.current = node;
          }}
          className={cn(
            "min-w-0 flex-1",
            fillWidth
              ? "w-full overflow-x-hidden"
              : "overflow-x-auto overscroll-x-contain [scrollbar-width:thin] [scrollbar-color:color-mix(in_oklab,var(--foreground)_20%,transparent)_transparent]",
          )}
        >
          <TooltipProvider delay={100}>
            <fieldset
              aria-label="Activity heatmap"
              className={cn(
                "m-0 min-w-0 border-0 p-0",
                "grid",
                fillWidth ? "w-full min-w-full" : "w-max",
              )}
              style={{
                gap,
                width: fillWidth ? "100%" : undefined,
                gridTemplateColumns,
                gridTemplateRows: `${hasHeader ? `${monthRowHeight}px` : "0px"} ${bodyRowTemplate}`,
              }}
            >
              {hasHeader
                ? monthColumnLabels.map(({ index, label }) => (
                    <div
                      key={`month-col-${index}-${label}`}
                      className="text-muted-foreground z-[1] flex items-end justify-self-start leading-none whitespace-nowrap"
                      style={{
                        gridRow: 1,
                        gridColumn: weekIndexToGridColumn[index],
                        fontSize: Math.max(10, fontSize),
                        minHeight: monthRowHeight,
                        lineHeight: 1,
                      }}
                    >
                      {gridLoading ? (
                        <Skeleton className="h-3 w-7 rounded-sm" />
                      ) : (
                        label
                      )}
                    </div>
                  ))
                : null}

              {showWeekFooter
                ? columns.map((column, weekIndex) => {
                    const anchor =
                      column.days.find((d): d is Date => d !== null) ??
                      column.weekStart;
                    return (
                      <div
                        key={`week-label-${toKey(column.weekStart)}`}
                        className="text-muted-foreground flex items-start justify-center leading-none tabular-nums"
                        style={{
                          gridRow: weekLabelRow,
                          gridColumn: weekIndexToGridColumn[weekIndex],
                          fontSize: Math.max(9, fontSize - 1),
                          minHeight: weekRowHeight,
                        }}
                      >
                        {gridLoading ? (
                          <Skeleton className="mx-auto h-2.5 w-4 rounded-sm" />
                        ) : (
                          anchor.getUTCDate()
                        )}
                      </div>
                    );
                  })
                : null}

              {columns.map((column, weekIndex) =>
                column.days.map((day, dayIndex) => {
                  const padSlot = HEATMAP_WEEKDAY_SLOTS[dayIndex] ?? "slot";
                  const padKey = `pad-${toKey(column.weekStart)}-${padSlot}`;
                  const style = {
                    gridColumn: weekIndexToGridColumn[weekIndex],
                    gridRow: dayIndex + dayRowOffset,
                  };
                  if (!day) {
                    return gridLoading ? (
                      <Skeleton
                        key={padKey}
                        aria-hidden
                        className={cn(
                          "h-full min-h-0 w-full min-w-0",
                          CELL_RADIUS,
                        )}
                        style={{
                          ...style,
                          aspectRatio: `${cellAspectW} / ${cellAspectH}`,
                        }}
                      />
                    ) : (
                      <div
                        key={padKey}
                        aria-hidden
                        className={cn(
                          "inset-ring-foreground/4 inset-ring h-full min-h-0 w-full min-w-0 bg-muted/20",
                          CELL_RADIUS,
                        )}
                        style={{
                          ...style,
                          aspectRatio: `${cellAspectW} / ${cellAspectH}`,
                        }}
                      />
                    );
                  }
                  const dateKey = toKey(day);
                  const boardCell = isCategorical
                    ? boardByDate.get(dateKey)
                    : undefined;
                  const value = isCategorical
                    ? (boardCell?.total ?? 0)
                    : (values.get(dateKey) ?? 0);
                  const level = levelFor(value, max, levels, scale);
                  const datum = { date: day, value };
                  const tooltipBreakdown =
                    isCategorical && categoricalTooltip === "basic"
                      ? breakdownRowsForTooltip(boardCell, value)
                      : [];

                  const body = renderTooltip ? (
                    renderTooltip(datum)
                  ) : isCategorical ? (
                    categoricalTooltip === "full" ? (
                      <>
                        <span className="font-medium tabular-nums">
                          {formatNumber(value)} {countNoun}
                        </span>
                        <span className="text-muted-foreground block">
                          {dateFormatter.format(day)}
                        </span>
                        {boardCell && boardCell.breakdown.length > 0 ? (
                          <ul className="mt-2 space-y-0.5">
                            {boardCell.breakdown.map((row) => (
                              <li
                                key={row.key}
                                className="flex justify-between gap-3 tabular-nums"
                              >
                                <span className="text-muted-foreground">
                                  {row.label}
                                </span>
                                <span>{formatNumber(row.count)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </>
                    ) : (
                      <>
                        <span className="font-medium text-popover-foreground">
                          {dateFormatter.format(day)}
                        </span>
                        <span className="text-muted-foreground mt-0.5 block tabular-nums">
                          {formatNumber(value)} {countNoun}
                        </span>
                        <span className="text-muted-foreground mt-2 block text-[10px] font-medium tracking-wide uppercase">
                          What happened
                        </span>
                        {tooltipBreakdown.length > 0 ? (
                          <ul className="mt-1 max-w-56 space-y-1 text-xs">
                            {tooltipBreakdown.map((row) => (
                              <li
                                key={row.key}
                                className="flex justify-between gap-4 tabular-nums"
                              >
                                <span className="text-muted-foreground">
                                  {row.label}
                                </span>
                                <span className="font-medium">
                                  {formatNumber(row.count)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-muted-foreground mt-1 block text-xs">
                            Nothing recorded
                          </span>
                        )}
                        <span className="text-muted-foreground mt-2 block text-[10px]">
                          Click to open filtered list
                        </span>
                      </>
                    )
                  ) : (
                    <>
                      <span className="font-medium tabular-nums">
                        {valueFormatter(value)} {unit}
                      </span>
                      <span className="text-muted-foreground block">
                        {dateFormatter.format(day)}
                      </span>
                    </>
                  );
                  const label = `${valueFormatter(value)} ${isCategorical ? countNoun : unit} on ${dateFormatter.format(day)}`;
                  const backgroundColor = isCategorical
                    ? value > 0 && boardCell
                      ? boardCell.color
                      : emptyColor
                    : palette[level];
                  const isSelected = isCategorical && selectedDate === dateKey;

                  if (gridLoading) {
                    return (
                      <Skeleton
                        key={toKey(day)}
                        aria-hidden
                        className={cn(
                          "h-full min-h-0 w-full min-w-0",
                          CELL_RADIUS,
                        )}
                        style={{
                          ...style,
                          aspectRatio: `${cellAspectW} / ${cellAspectH}`,
                        }}
                      />
                    );
                  }

                  const cell = (
                    <button
                      type="button"
                      aria-label={label}
                      aria-pressed={isSelected}
                      data-level={level}
                      data-date={dateKey}
                      onClick={() => {
                        if (isCategorical) {
                          onSelectDate?.(dateKey);
                        }
                        onCellClick?.(datum);
                      }}
                      className={cn(
                        "focus-visible:ring-ring/60 ring-inset outline-none transition-[filter] duration-100 hover:brightness-110 focus-visible:ring-2 dark:hover:brightness-125",
                        CELL_RADIUS,
                        "inset-ring-foreground/6 inset-ring",
                        "h-full min-h-0 w-full min-w-0",
                        isSelected &&
                          "ring-2 ring-foreground ring-offset-1 ring-offset-background",
                        onCellClick || onSelectDate
                          ? "cursor-pointer"
                          : "cursor-default",
                      )}
                      style={{
                        ...style,
                        backgroundColor,
                        aspectRatio: `${cellAspectW} / ${cellAspectH}`,
                      }}
                    />
                  );

                  if (body === null) {
                    return (
                      <React.Fragment key={toKey(day)}>{cell}</React.Fragment>
                    );
                  }

                  return (
                    <Tooltip key={toKey(day)}>
                      <TooltipTrigger render={cell} />
                      <TooltipPopup
                        sideOffset={6}
                        className="max-w-64 px-3 py-2 text-start"
                      >
                        {body}
                      </TooltipPopup>
                    </Tooltip>
                  );
                }),
              )}
            </fieldset>
          </TooltipProvider>
        </div>
      </div>

      {legendLoading && isCategorical ? (
        <div
          aria-hidden
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5"
          style={{
            minHeight: categoricalLegendReservedHeight(
              Math.max(categoricalLegendCount, 1),
            ),
          }}
        >
          {(
            [
              "heatmap-legend-skel-1",
              "heatmap-legend-skel-2",
              "heatmap-legend-skel-3",
              "heatmap-legend-skel-4",
              "heatmap-legend-skel-5",
              "heatmap-legend-skel-6",
            ] as const
          )
            .slice(0, Math.max(categoricalLegendCount, 1))
            .map((skeletonKey) => (
              <Skeleton
                key={skeletonKey}
                className="h-3.5 w-[5.25rem] rounded-sm"
              />
            ))}
        </div>
      ) : isCategorical && legendItems && legendItems.length > 0 ? (
        <div
          className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1.5"
          style={{
            fontSize,
            minHeight: categoricalLegendReservedHeight(categoricalLegendCount),
          }}
        >
          {legendItems.map((item, index) => (
            <span
              key={`${item.key}-${index}`}
              className="inline-flex items-center gap-1.5 leading-none"
            >
              <span
                className={cn(
                  "inset-ring-foreground/6 inset-ring shrink-0",
                  CELL_RADIUS,
                )}
                style={{
                  backgroundColor: item.color,
                  width: 10,
                  height: 6,
                }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      ) : showLegend ? (
        <div
          className="text-muted-foreground flex items-center justify-end gap-1"
          style={{ fontSize }}
        >
          <span className="me-0.5">Less</span>
          {palette.map((fill) => (
            <span
              key={fill}
              className={cn("inset-ring-foreground/6 inset-ring", CELL_RADIUS)}
              style={{
                width: resolvedCellWidth,
                height: resolvedCellHeight,
                backgroundColor: fill,
              }}
            />
          ))}
          <span className="ms-0.5">More</span>
        </div>
      ) : null}
    </div>
  );
}

export { ActivityHeatmap };
