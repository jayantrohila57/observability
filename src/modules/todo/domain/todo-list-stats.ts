import { PRIORITY_LABELS, STATUS_LABELS } from "./todo.constants";
import type { TodoPriority, TodoStats, TodoStatus } from "./todo.types";
import {
  TODO_PRIORITY_WORKFLOW_ORDER,
  TODO_STATUS_WORKFLOW_ORDER,
} from "./todo-enums";

export type TodoStatsStatusKey =
  | "backlog"
  | "todo"
  | "inProgress"
  | "onHold"
  | "blocked"
  | "done"
  | "cancelled";

export type TodoStatsPriorityKey =
  | "priorityNone"
  | "priorityLow"
  | "priorityMedium"
  | "priorityHigh"
  | "priorityUrgent";

export type TodoStatsDeadlineKey =
  | "overdue"
  | "dueToday"
  | "dueNext7Days"
  | "dueLater"
  | "noDueDate";

export type DeadlineDistributionSegment = {
  key: TodoStatsDeadlineKey;
  label: string;
  count: number;
  share: number;
  weight: number;
};

const DEADLINE_BUCKET_LABELS: Record<TodoStatsDeadlineKey, string> = {
  overdue: "Overdue",
  dueToday: "Due today",
  dueNext7Days: "Next 7 days",
  dueLater: "Later",
  noDueDate: "No due date",
};

const DEADLINE_BUCKET_ORDER: TodoStatsDeadlineKey[] = [
  "overdue",
  "dueToday",
  "dueNext7Days",
  "dueLater",
  "noDueDate",
];

const STATUS_STAT_KEY: Record<
  (typeof TODO_STATUS_WORKFLOW_ORDER)[number],
  TodoStatsStatusKey
> = {
  backlog: "backlog",
  todo: "todo",
  in_progress: "inProgress",
  on_hold: "onHold",
  blocked: "blocked",
  done: "done",
  cancelled: "cancelled",
};

const PRIORITY_STAT_KEY: Record<
  (typeof TODO_PRIORITY_WORKFLOW_ORDER)[number],
  TodoStatsPriorityKey
> = {
  none: "priorityNone",
  low: "priorityLow",
  medium: "priorityMedium",
  high: "priorityHigh",
  urgent: "priorityUrgent",
};

/** Minimum flex weight so empty buckets still show as a pill (matches design comp). */
const MIN_SEGMENT_WEIGHT = 0.045;

export function todoPendingCount(stats: TodoStats): number {
  return Math.max(0, stats.total - stats.done - stats.cancelled);
}

export function todoCompletionPercent(stats: TodoStats): number {
  if (stats.total <= 0) {
    return 0;
  }
  return Math.round((stats.done / stats.total) * 100);
}

export function todoHighUrgentCount(stats: TodoStats): number {
  return stats.priorityHigh + stats.priorityUrgent;
}

export function todoOverdueShareOfPending(stats: TodoStats): number | null {
  const pending = todoPendingCount(stats);
  if (pending <= 0) {
    return null;
  }
  return Math.round((stats.overdue / pending) * 1000) / 10;
}

export type DistributionSegment = {
  key: string;
  label: string;
  count: number;
  share: number;
  /** Flex grow weight including minimum visibility for zero counts. */
  weight: number;
  filterValue: TodoStatus | TodoPriority;
};

function segmentWeight(count: number, total: number): number {
  if (total <= 0) {
    return 1;
  }
  const share = count / total;
  return Math.max(share, count > 0 ? share : MIN_SEGMENT_WEIGHT);
}

export function statusDistributionSegments(
  stats: TodoStats,
): DistributionSegment[] {
  const total = stats.total;

  return TODO_STATUS_WORKFLOW_ORDER.map((status) => {
    const key = STATUS_STAT_KEY[status];
    const count = stats[key];
    const share = total > 0 ? count / total : 0;
    return {
      key,
      label: STATUS_LABELS[status],
      count,
      share,
      weight: segmentWeight(count, total),
      filterValue: status,
    };
  });
}

export function deadlineDistributionSegments(
  stats: TodoStats,
): DeadlineDistributionSegment[] {
  const pending = todoPendingCount(stats);

  return DEADLINE_BUCKET_ORDER.map((key) => {
    const count = stats[key];
    const share = pending > 0 ? count / pending : 0;
    return {
      key,
      label: DEADLINE_BUCKET_LABELS[key],
      count,
      share,
      weight: segmentWeight(count, pending),
    };
  });
}

export function priorityDistributionSegments(
  stats: TodoStats,
): DistributionSegment[] {
  const total = stats.total;

  return TODO_PRIORITY_WORKFLOW_ORDER.map((priority) => {
    const key = PRIORITY_STAT_KEY[priority];
    const count = stats[key];
    const share = total > 0 ? count / total : 0;
    return {
      key,
      label: PRIORITY_LABELS[priority],
      count,
      share,
      weight: segmentWeight(count, total),
      filterValue: priority,
    };
  });
}
