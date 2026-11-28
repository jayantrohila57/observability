import type { Todo } from "@/db/schema";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";

export function formatTodoInsightShortId(id: string): string {
  return `TODO-${id.slice(0, 8).toUpperCase()}`;
}

export function todoInsightSummaryLine(todo: Todo): string {
  const description = todo.description?.trim();
  if (description) {
    const sentence = description.split(/(?<=[.!?])\s+/)[0] ?? description;
    return sentence.length > 160 ? `${sentence.slice(0, 157)}…` : sentence;
  }

  const status = STATUS_LABELS[todo.status];
  const priority = PRIORITY_LABELS[todo.priority];

  if (todo.archivedAt) {
    return `Archived task · ${status} · ${priority} priority · version ${todo.version}.`;
  }

  if (todo.deletedAt) {
    return `Deleted task · last recorded as ${status} · v${todo.version}.`;
  }

  return `Active task · ${status} · ${priority} priority · version ${todo.version}.`;
}
