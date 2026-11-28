import type {
  TodoStatsDeadlineKey,
  TodoStatsPriorityKey,
  TodoStatsStatusKey,
} from "../../domain/todo-list-stats";
import {
  PRIORITY_WORKFLOW_BAR_CLASS,
  STATUS_WORKFLOW_BAR_CLASS,
} from "../../domain/workflow-distribution-colors";

/** Bar fills aligned with table/toolbar workflow colors. */
export const STATUS_DISTRIBUTION_CLASS: Record<TodoStatsStatusKey, string> = {
  backlog: STATUS_WORKFLOW_BAR_CLASS.backlog,
  todo: STATUS_WORKFLOW_BAR_CLASS.todo,
  inProgress: STATUS_WORKFLOW_BAR_CLASS.in_progress,
  onHold: STATUS_WORKFLOW_BAR_CLASS.on_hold,
  blocked: STATUS_WORKFLOW_BAR_CLASS.blocked,
  done: STATUS_WORKFLOW_BAR_CLASS.done,
  cancelled: STATUS_WORKFLOW_BAR_CLASS.cancelled,
};

export const PRIORITY_DISTRIBUTION_CLASS: Record<TodoStatsPriorityKey, string> =
  {
    priorityNone: PRIORITY_WORKFLOW_BAR_CLASS.none,
    priorityLow: PRIORITY_WORKFLOW_BAR_CLASS.low,
    priorityMedium: PRIORITY_WORKFLOW_BAR_CLASS.medium,
    priorityHigh: PRIORITY_WORKFLOW_BAR_CLASS.high,
    priorityUrgent: PRIORITY_WORKFLOW_BAR_CLASS.urgent,
  };

export const DEADLINE_DISTRIBUTION_CLASS: Record<TodoStatsDeadlineKey, string> =
  {
    overdue: "bg-[var(--color-red-500)]",
    dueToday: "bg-[var(--color-yellow-500)]",
    dueNext7Days: "bg-[var(--color-blue-500)]",
    dueLater: "bg-[var(--color-slate-500)]",
    noDueDate: "bg-[var(--color-zinc-500)]",
  };
