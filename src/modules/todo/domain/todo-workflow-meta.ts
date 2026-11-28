import { PRIORITY_LABELS, STATUS_LABELS } from "./todo.constants";
import type { TodoPriority, TodoStatus } from "./todo.types";

export const STATUS_DESCRIPTIONS: Record<TodoStatus, string> = {
  backlog: "Not planned",
  todo: "Ready to start",
  in_progress: "Currently working",
  on_hold: "Paused",
  blocked: "Requires attention",
  done: "Completed",
  cancelled: "Terminated",
};

export const PRIORITY_DESCRIPTIONS: Record<TodoPriority, string> = {
  none: "Not prioritized",
  low: "Can wait",
  medium: "Normal importance",
  high: "Needs attention",
  urgent: "Immediate attention",
};

export const PRIORITY_LEVEL_FRACTION: Record<TodoPriority, string> = {
  none: "0/4",
  low: "1/4",
  medium: "2/4",
  high: "3/4",
  urgent: "4/4",
};

export function statusLabel(status: TodoStatus): string {
  return STATUS_LABELS[status] ?? status;
}

export function priorityLabel(priority: TodoPriority): string {
  return PRIORITY_LABELS[priority] ?? priority;
}
