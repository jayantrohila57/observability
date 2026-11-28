import type { TodoStatus } from "./todo.types";
import { isTerminalTodoStatus } from "./todo-enums";

/** Parse `YYYY-MM-DD` without timezone shift. */
export function parseIsoDueDate(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function formatIsoDueDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Calendar pick → stored due date (local calendar day, noon-safe). */
export function isoDateFromCalendarSelection(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  return formatIsoDueDate(new Date(y, m, d, 12, 0, 0, 0));
}

export function displayDueDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function isDueDateOverdue(value: string | null, status: TodoStatus) {
  if (!value || isTerminalTodoStatus(status)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${value}T12:00:00`);
  return due < today;
}
