import type { Todo } from "@/db/schema";
import type { UpdateTodoInput } from "@/modules/todo/todo.schema";

import {
  TODO_ACTIVITY_CHANGE_FIELDS,
  type TodoActivityChangeField,
  type TodoActivityChangeRecord,
} from "./activity-changes";

type TodoSnapshot = Pick<
  Todo,
  "title" | "description" | "status" | "priority" | "dueDate"
>;

function snapshotValue(
  todo: TodoSnapshot,
  field: TodoActivityChangeField,
): string | null {
  switch (field) {
    case "title":
      return todo.title;
    case "description":
      return todo.description;
    case "status":
      return todo.status;
    case "priority":
      return todo.priority;
    case "dueDate":
      return todo.dueDate;
    default:
      return null;
  }
}

function patchValue(
  data: UpdateTodoInput["data"],
  field: TodoActivityChangeField,
): string | null | undefined {
  switch (field) {
    case "title":
      return data.title;
    case "description":
      return data.description;
    case "status":
      return data.status;
    case "priority":
      return data.priority;
    case "dueDate":
      return data.dueDate;
    default:
      return undefined;
  }
}

function valuesEqual(
  field: TodoActivityChangeField,
  before: string | null,
  after: string | null,
): boolean {
  const normalizedBefore =
    field === "description" ? (before ?? "") : (before ?? null);
  const normalizedAfter =
    field === "description" ? (after ?? "") : (after ?? null);
  return normalizedBefore === normalizedAfter;
}

export function buildTodoActivityChanges(
  before: TodoSnapshot,
  data: UpdateTodoInput["data"],
): TodoActivityChangeRecord[] {
  const changes: TodoActivityChangeRecord[] = [];

  for (const field of TODO_ACTIVITY_CHANGE_FIELDS) {
    const next = patchValue(data, field);
    if (next === undefined) {
      continue;
    }
    const prev = snapshotValue(before, field);
    const to = next;
    if (valuesEqual(field, prev, to)) {
      continue;
    }
    changes.push({ field, from: prev, to });
  }

  return changes;
}
