/** Shared enum values (client + server). Keep in sync with `src/db/schema.ts` pgEnum. */

export const TODO_STATUS_VALUES = [
  "backlog",
  "todo",
  "in_progress",
  "on_hold",
  "blocked",
  "done",
  "cancelled",
] as const;

export const TODO_PRIORITY_VALUES = [
  "none",
  "low",
  "medium",
  "high",
  "urgent",
] as const;

export type TodoStatusValue = (typeof TODO_STATUS_VALUES)[number];
export type TodoPriorityValue = (typeof TODO_PRIORITY_VALUES)[number];
