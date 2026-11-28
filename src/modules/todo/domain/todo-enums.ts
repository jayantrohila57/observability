import type { TodoPriority, TodoStatus } from "./todo.types";
import { TODO_PRIORITY_VALUES, TODO_STATUS_VALUES } from "./todo-enum-values";

export const TODO_STATUS_VALUES_EXPORT = TODO_STATUS_VALUES;
export const TODO_PRIORITY_VALUES_EXPORT = TODO_PRIORITY_VALUES;

/** Workflow order for selects and status column sorting. */
export const TODO_STATUS_WORKFLOW_ORDER = TODO_STATUS_VALUES;

/** Priority order for selects and priority column sorting (lowest → highest). */
export const TODO_PRIORITY_WORKFLOW_ORDER = TODO_PRIORITY_VALUES;

export const TERMINAL_TODO_STATUSES = [
  "done",
  "cancelled",
] as const satisfies readonly TodoStatus[];

export function isTerminalTodoStatus(status: TodoStatus): boolean {
  return (TERMINAL_TODO_STATUSES as readonly string[]).includes(status);
}

export function isTodoStatus(value: string): value is TodoStatus {
  return (TODO_STATUS_VALUES as readonly string[]).includes(value);
}

export function isTodoPriority(value: string): value is TodoPriority {
  return (TODO_PRIORITY_VALUES as readonly string[]).includes(value);
}

export const STATUS_SORT_RANK: Record<TodoStatus, number> = {
  backlog: 0,
  todo: 1,
  in_progress: 2,
  on_hold: 3,
  blocked: 4,
  done: 5,
  cancelled: 6,
};

export const PRIORITY_SORT_RANK: Record<TodoPriority, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

/** Stats object keys (camelCase) per status. */
export const TODO_STATUS_STAT_KEY: Record<TodoStatus, string> = {
  backlog: "backlog",
  todo: "todo",
  in_progress: "inProgress",
  on_hold: "onHold",
  blocked: "blocked",
  done: "done",
  cancelled: "cancelled",
};
