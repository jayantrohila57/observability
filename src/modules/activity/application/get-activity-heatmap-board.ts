import { gte, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import type { TodoActivityKind } from "@/db/schema";
import { todoActivityEvents, todos, todoVersions } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { isTodoStatus } from "@/modules/todo/domain/todo-enums";

import type {
  ActivityHeatmapBoard,
  ActivityHeatmapDay,
} from "../domain/activity.types";
import {
  ACTION_PRECEDENCE,
  ACTIVITY_HEATMAP_CALENDAR_YEAR,
  ACTIVITY_HEATMAP_WEEKS_DEFAULT,
  type ActivityHeatmapTab,
  activityHeatmapCalendarYear,
  bucketPrecedenceIndex,
  colorForAction,
  colorForOverdueBucket,
  colorForPriority,
  colorForStatus,
  highestPrecedenceKey,
  legendForTab,
  OVERDUE_BUCKETS,
  type OverdueBucket,
  overdueBucketForDays,
  PRIORITY_PRECEDENCE,
  STATUS_PRECEDENCE,
  tabKpiLabel,
} from "../domain/activity-heatmap-tabs";

const DAY_MS = 86_400_000;

type DayAccumulator = {
  breakdown: Map<string, number>;
  total: number;
};

function isoUtcDateFromDate(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addUtcDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number) as [number, number, number];
  const next = new Date(Date.UTC(y, m - 1, d));
  next.setUTCDate(next.getUTCDate() + days);
  return isoUtcDateFromDate(next);
}

function eachDateKey(startKey: string, endKey: string): string[] {
  const keys: string[] = [];
  let cursor = startKey;
  while (cursor <= endKey) {
    keys.push(cursor);
    cursor = addUtcDays(cursor, 1);
  }
  return keys;
}

function endOfUtcDayMs(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d, 23, 59, 59, 999);
}

function daysBetweenIso(dueDate: string, asOfDate: string): number {
  const [y1, m1, d1] = dueDate.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const [y2, m2, d2] = asOfDate.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.floor((b - a) / DAY_MS);
}

function emptyAccumulator(): DayAccumulator {
  return { breakdown: new Map(), total: 0 };
}

function bump(acc: DayAccumulator, key: string, by = 1) {
  acc.breakdown.set(key, (acc.breakdown.get(key) ?? 0) + by);
  acc.total += by;
}

function finalizeDay(
  date: string,
  acc: DayAccumulator,
  tab: ActivityHeatmapTab,
  dominantKey: string | null,
): ActivityHeatmapDay {
  const legend = legendForTab(tab);
  const labelByKey = new Map(legend.map((item) => [item.key, item.label]));
  const breakdown = [...acc.breakdown.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      label: labelByKey.get(key) ?? key,
      count,
    }));

  let color = "var(--muted)";
  if (acc.total > 0 && dominantKey) {
    switch (tab) {
      case "actions":
        color = colorForAction(dominantKey as TodoActivityKind);
        break;
      case "priority":
        color = colorForPriority(dominantKey as TodoPriority);
        break;
      case "status":
        color = colorForStatus(dominantKey as TodoStatus);
        break;
      case "overdue":
        color = colorForOverdueBucket(dominantKey as OverdueBucket);
        break;
    }
  }

  return {
    date,
    total: acc.total,
    dominantKey,
    color,
    breakdown,
  };
}

async function buildActionsBoard(
  startAt: Date,
  dateKeys: string[],
): Promise<ActivityHeatmapDay[]> {
  const db = getDb();
  const rows = await db
    .select({
      kind: todoActivityEvents.kind,
      occurredAt: todoActivityEvents.occurredAt,
    })
    .from(todoActivityEvents)
    .where(gte(todoActivityEvents.occurredAt, startAt));

  const byDay = new Map<string, DayAccumulator>();
  for (const key of dateKeys) {
    byDay.set(key, emptyAccumulator());
  }

  for (const row of rows) {
    const day = isoUtcDateFromDate(row.occurredAt);
    const acc = byDay.get(day);
    if (!acc) {
      continue;
    }
    bump(acc, row.kind);
  }

  return dateKeys.map((date) => {
    const acc = byDay.get(date) ?? emptyAccumulator();
    const dominant = highestPrecedenceKey(
      ACTION_PRECEDENCE,
      acc.breakdown.keys(),
    );
    return finalizeDay(date, acc, "actions", dominant);
  });
}

async function buildPriorityBoard(
  startAt: Date,
  dateKeys: string[],
): Promise<ActivityHeatmapDay[]> {
  const db = getDb();
  const rows = await db
    .select({
      priority: todoVersions.priority,
      recordedAt: todoVersions.recordedAt,
    })
    .from(todoVersions)
    .where(gte(todoVersions.recordedAt, startAt));

  const byDay = new Map<string, DayAccumulator>();
  for (const key of dateKeys) {
    byDay.set(key, emptyAccumulator());
  }

  for (const row of rows) {
    const day = isoUtcDateFromDate(row.recordedAt);
    const acc = byDay.get(day);
    if (!acc) {
      continue;
    }
    bump(acc, row.priority);
  }

  return dateKeys.map((date) => {
    const acc = byDay.get(date) ?? emptyAccumulator();
    const dominant = highestPrecedenceKey(
      PRIORITY_PRECEDENCE,
      acc.breakdown.keys(),
    );
    return finalizeDay(date, acc, "priority", dominant);
  });
}

async function buildStatusBoard(
  startAt: Date,
  dateKeys: string[],
): Promise<ActivityHeatmapDay[]> {
  const db = getDb();
  const rows = await db
    .select({
      detail: todoActivityEvents.detail,
      occurredAt: todoActivityEvents.occurredAt,
    })
    .from(todoActivityEvents)
    .where(gte(todoActivityEvents.occurredAt, startAt));

  const byDay = new Map<string, DayAccumulator>();
  for (const key of dateKeys) {
    byDay.set(key, emptyAccumulator());
  }

  for (const row of rows) {
    const detail = row.detail;
    if (
      !detail ||
      typeof detail !== "object" ||
      !Array.isArray(detail.changes)
    ) {
      continue;
    }
    const day = isoUtcDateFromDate(row.occurredAt);
    const acc = byDay.get(day);
    if (!acc) {
      continue;
    }
    for (const entry of detail.changes) {
      if (!entry || typeof entry !== "object") {
        continue;
      }
      const field = (entry as { field?: unknown }).field;
      const to = (entry as { to?: unknown }).to;
      if (field !== "status" || typeof to !== "string" || !isTodoStatus(to)) {
        continue;
      }
      bump(acc, to);
    }
  }

  return dateKeys.map((date) => {
    const acc = byDay.get(date) ?? emptyAccumulator();
    const dominant = highestPrecedenceKey(
      STATUS_PRECEDENCE,
      acc.breakdown.keys(),
    );
    return finalizeDay(date, acc, "status", dominant);
  });
}

async function buildOverdueBoard(
  startAt: Date,
  dateKeys: string[],
): Promise<ActivityHeatmapDay[]> {
  const db = getDb();
  const [todoRows, versionRows] = await Promise.all([
    db
      .select({
        id: todos.id,
        createdAt: todos.createdAt,
        deletedAt: todos.deletedAt,
        status: todos.status,
        dueDate: todos.dueDate,
      })
      .from(todos)
      .where(isNull(todos.deletedAt)),
    db
      .select({
        todoId: todoVersions.todoId,
        status: todoVersions.status,
        dueDate: todoVersions.dueDate,
        recordedAt: todoVersions.recordedAt,
      })
      .from(todoVersions)
      .where(
        gte(
          todoVersions.recordedAt,
          new Date(startAt.getTime() - 400 * DAY_MS),
        ),
      ),
  ]);

  const versionsByTodo = new Map<string, typeof versionRows>();
  for (const row of versionRows) {
    const list = versionsByTodo.get(row.todoId) ?? [];
    list.push(row);
    versionsByTodo.set(row.todoId, list);
  }
  for (const list of versionsByTodo.values()) {
    list.sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime());
  }

  const byDay = new Map<string, DayAccumulator>();
  for (const key of dateKeys) {
    byDay.set(key, emptyAccumulator());
  }

  const terminal: TodoStatus[] = ["done", "cancelled"];

  for (const date of dateKeys) {
    const endMs = endOfUtcDayMs(date);
    const acc = byDay.get(date);
    if (!acc) {
      continue;
    }
    for (const todo of todoRows) {
      if (todo.createdAt.getTime() > endMs) {
        continue;
      }
      if (todo.deletedAt && todo.deletedAt.getTime() <= endMs) {
        continue;
      }

      const versions = versionsByTodo.get(todo.id) ?? [];
      let status: TodoStatus = todo.status;
      let dueDate: string | null = todo.dueDate;
      for (let i = versions.length - 1; i >= 0; i--) {
        const version = versions[i];
        if (!version) {
          continue;
        }
        if (version.recordedAt.getTime() <= endMs) {
          status = version.status;
          dueDate = version.dueDate;
          break;
        }
      }

      if (terminal.includes(status)) {
        continue;
      }
      if (!dueDate || dueDate >= date) {
        continue;
      }

      const overdueDays = daysBetweenIso(dueDate, date);
      const bucket = overdueBucketForDays(overdueDays);
      if (!bucket) {
        continue;
      }
      bump(acc, bucket);
    }
  }

  return dateKeys.map((date) => {
    const acc = byDay.get(date) ?? emptyAccumulator();
    let dominant: OverdueBucket | null = null;
    let dominantIndex = -1;
    for (const bucket of OVERDUE_BUCKETS) {
      if ((acc.breakdown.get(bucket) ?? 0) > 0) {
        const index = bucketPrecedenceIndex(bucket);
        if (index > dominantIndex) {
          dominantIndex = index;
          dominant = bucket;
        }
      }
    }
    return finalizeDay(date, acc, "overdue", dominant);
  });
}

export async function getActivityHeatmapBoard(
  tab: ActivityHeatmapTab,
  weeks: number = ACTIVITY_HEATMAP_WEEKS_DEFAULT,
): Promise<ActivityHeatmapBoard> {
  const safeWeeks = Math.min(Math.max(Math.floor(weeks), 12), 52);
  const year = activityHeatmapCalendarYear();

  let startKey: string;
  let endKey: string;
  let startAt: Date;

  if (ACTIVITY_HEATMAP_CALENDAR_YEAR) {
    startKey = `${year}-01-01`;
    endKey = `${year}-12-31`;
    startAt = new Date(Date.UTC(year, 0, 1));
  } else {
    const endAt = new Date();
    endKey = isoUtcDateFromDate(endAt);
    startAt = new Date(endAt.getTime() - (safeWeeks * 7 - 1) * DAY_MS);
    startKey = isoUtcDateFromDate(startAt);
  }

  const dateKeys = eachDateKey(startKey, endKey);

  let days: ActivityHeatmapDay[];
  switch (tab) {
    case "actions":
      days = await buildActionsBoard(startAt, dateKeys);
      break;
    case "priority":
      days = await buildPriorityBoard(startAt, dateKeys);
      break;
    case "status":
      days = await buildStatusBoard(startAt, dateKeys);
      break;
    case "overdue":
      days = await buildOverdueBoard(startAt, dateKeys);
      break;
  }

  const kpiTotal = days.reduce((sum, day) => sum + day.total, 0);

  return {
    tab,
    weeks: safeWeeks,
    year,
    periodLabel: `Jan – Dec ${year}`,
    kpiTotal,
    kpiLabel: tabKpiLabel(tab),
    legend: [
      {
        key: "legend-empty",
        label: "None recorded",
        color: "var(--muted)",
      },
      ...legendForTab(tab),
    ],
    days,
  };
}
