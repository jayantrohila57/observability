import type { TodoActivityKind } from "@/db/schema";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { ACTIVITY_EVENT_META } from "./activity-event-meta";

export const ACTIVITY_HEATMAP_TABS = [
  "status",
  "actions",
  "priority",
  "overdue",
] as const;

export type ActivityHeatmapTab = (typeof ACTIVITY_HEATMAP_TABS)[number];

export const ACTIVITY_HEATMAP_TAB_DEFAULT = ACTIVITY_HEATMAP_TABS[0];

/** Rolling window length when not using the calendar-year board range. */
export const ACTIVITY_HEATMAP_WEEKS_DEFAULT = 52;

export const ACTIVITY_HEATMAP_CALENDAR_YEAR = true;

/** UTC calendar year for heatmap board queries (API / route handlers — not static page prerender). */
export function activityHeatmapCalendarYear(): number {
  return new Date().getUTCFullYear();
}

/** Lowest → highest visual precedence (winner = highest index present that day). */
export const ACTION_PRECEDENCE = [
  "created",
  "updated",
  "archived",
  "restored",
  "deleted",
] as const satisfies readonly TodoActivityKind[];

export const PRIORITY_PRECEDENCE = [
  "none",
  "low",
  "medium",
  "high",
  "urgent",
] as const satisfies readonly TodoPriority[];

export const STATUS_PRECEDENCE = [
  "backlog",
  "todo",
  "in_progress",
  "on_hold",
  "blocked",
  "done",
  "cancelled",
] as const satisfies readonly TodoStatus[];

export const OVERDUE_BUCKETS = ["1-3", "4-7", "8-14", "15+"] as const;

export type OverdueBucket = (typeof OVERDUE_BUCKETS)[number];

export function actionLabel(kind: TodoActivityKind): string {
  return ACTIVITY_EVENT_META[kind].label;
}

export function priorityLabel(priority: TodoPriority): string {
  return PRIORITY_LABELS[priority];
}

export function statusLabel(status: TodoStatus): string {
  return STATUS_LABELS[status];
}

export function tabKpiLabel(tab: ActivityHeatmapTab): string {
  switch (tab) {
    case "actions":
      return "Action events";
    case "priority":
      return "Priority changes";
    case "status":
      return "Status changes";
    case "overdue":
      return "Overdue task-days";
  }
}

export function legendForTab(tab: ActivityHeatmapTab): {
  key: string;
  label: string;
  color: string;
}[] {
  switch (tab) {
    case "actions":
      return ACTION_PRECEDENCE.map((key) => ({
        key,
        label: actionLabel(key),
        color: actionCssColor(key),
      }));
    case "priority":
      return PRIORITY_PRECEDENCE.map((key) => ({
        key,
        label: priorityLabel(key),
        color: priorityCssColor(key),
      }));
    case "status":
      return STATUS_PRECEDENCE.map((key) => ({
        key,
        label: statusLabel(key),
        color: statusCssColor(key),
      }));
    case "overdue":
      return [
        { key: "1-3", label: "1–3 days", color: "var(--color-yellow-500)" },
        { key: "4-7", label: "4–7 days", color: "var(--color-orange-500)" },
        { key: "8-14", label: "8–14 days", color: "var(--color-red-400)" },
        { key: "15+", label: "15+ days", color: "var(--color-red-700)" },
      ];
  }
}

function actionCssColor(kind: TodoActivityKind): string {
  const map: Record<TodoActivityKind, string> = {
    created: "var(--color-emerald-500)",
    updated: "var(--color-blue-500)",
    archived: "var(--color-zinc-500)",
    restored: "var(--color-violet-500)",
    deleted: "var(--color-red-500)",
  };
  return map[kind];
}

function priorityCssColor(priority: TodoPriority): string {
  const map: Record<TodoPriority, string> = {
    none: "var(--color-zinc-500)",
    low: "var(--color-slate-400)",
    medium: "var(--color-yellow-500)",
    high: "var(--color-orange-500)",
    urgent: "var(--color-red-500)",
  };
  return map[priority];
}

function statusCssColor(status: TodoStatus): string {
  const map: Record<TodoStatus, string> = {
    backlog: "var(--color-slate-500)",
    todo: "var(--color-zinc-400)",
    in_progress: "var(--color-blue-500)",
    on_hold: "var(--color-yellow-500)",
    blocked: "var(--color-red-500)",
    done: "var(--color-emerald-500)",
    cancelled: "var(--color-zinc-500)",
  };
  return map[status];
}

export function colorForAction(kind: TodoActivityKind): string {
  return actionCssColor(kind);
}

export function colorForPriority(priority: TodoPriority): string {
  return priorityCssColor(priority);
}

export function colorForStatus(status: TodoStatus): string {
  return statusCssColor(status);
}

export function colorForOverdueBucket(bucket: OverdueBucket): string {
  const map: Record<OverdueBucket, string> = {
    "1-3": "var(--color-yellow-500)",
    "4-7": "var(--color-orange-500)",
    "8-14": "var(--color-red-400)",
    "15+": "var(--color-red-700)",
  };
  return map[bucket];
}

export function highestPrecedenceKey<T extends string>(
  order: readonly T[],
  keys: Iterable<T>,
): T | null {
  let best: T | null = null;
  let bestIndex = -1;
  for (const key of keys) {
    const index = order.indexOf(key as T);
    if (index > bestIndex) {
      bestIndex = index;
      best = key;
    }
  }
  return best;
}

export function overdueBucketForDays(days: number): OverdueBucket | null {
  if (days < 1) {
    return null;
  }
  if (days <= 3) {
    return "1-3";
  }
  if (days <= 7) {
    return "4-7";
  }
  if (days <= 14) {
    return "8-14";
  }
  return "15+";
}

export function bucketPrecedenceIndex(bucket: OverdueBucket): number {
  return OVERDUE_BUCKETS.indexOf(bucket);
}
