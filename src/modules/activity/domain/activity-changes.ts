import type { TodoActivityKind } from "@/db/schema";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { displayDueDate } from "@/modules/todo/domain/todo-dates";

export const TODO_ACTIVITY_CHANGE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
] as const;

export type TodoActivityChangeField =
  (typeof TODO_ACTIVITY_CHANGE_FIELDS)[number];

export type TodoActivityChangeRecord = {
  field: TodoActivityChangeField;
  from: string | null;
  to: string | null;
};

export type ActivityChangeLine = {
  field: TodoActivityChangeField;
  fieldLabel: string;
  from: string;
  to: string;
};

const FIELD_LABELS: Record<TodoActivityChangeField, string> = {
  title: "Title",
  description: "Description",
  status: "Status",
  priority: "Priority",
  dueDate: "Due date",
};

function isChangeField(value: string): value is TodoActivityChangeField {
  return (TODO_ACTIVITY_CHANGE_FIELDS as readonly string[]).includes(value);
}

export function formatActivityFieldValue(
  field: TodoActivityChangeField,
  raw: string | null,
): string {
  if (raw === null || raw === "") {
    if (field === "description" || field === "dueDate") {
      return "None";
    }
    return "—";
  }

  if (field === "status") {
    return STATUS_LABELS[raw as TodoStatus] ?? raw;
  }
  if (field === "priority") {
    return PRIORITY_LABELS[raw as TodoPriority] ?? raw;
  }
  if (field === "dueDate") {
    return displayDueDate(raw);
  }

  return raw;
}

function parseChangeRecords(
  detail: Record<string, unknown>,
): TodoActivityChangeRecord[] | null {
  if (!Array.isArray(detail.changes)) {
    return null;
  }

  const records: TodoActivityChangeRecord[] = [];
  for (const entry of detail.changes) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const field = (entry as { field?: unknown }).field;
    if (typeof field !== "string" || !isChangeField(field)) {
      continue;
    }
    const from = (entry as { from?: unknown }).from;
    const to = (entry as { to?: unknown }).to;
    records.push({
      field,
      from: from === null || typeof from === "string" ? from : null,
      to: to === null || typeof to === "string" ? to : null,
    });
  }

  return records.length > 0 ? records : null;
}

export function activityChangeLines(
  kind: TodoActivityKind,
  detail: Record<string, unknown> | null,
): ActivityChangeLine[] | null {
  if (!detail || kind !== "updated") {
    return null;
  }

  const records = parseChangeRecords(detail);
  if (!records) {
    return null;
  }

  return records.map((record) => ({
    field: record.field,
    fieldLabel: FIELD_LABELS[record.field],
    from: formatActivityFieldValue(record.field, record.from),
    to: formatActivityFieldValue(record.field, record.to),
  }));
}
