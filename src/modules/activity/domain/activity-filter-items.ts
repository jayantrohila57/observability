import type { TodoActivityKind } from "@/db/schema";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import {
  TODO_PRIORITY_WORKFLOW_ORDER,
  TODO_STATUS_WORKFLOW_ORDER,
} from "@/modules/todo/domain/todo-enums";

import { ACTIVITY_EVENT_META } from "./activity-event-meta";

export const ACTIVITY_FILTER_ALL = "__all__" as const;

export const ACTIVITY_KIND_FILTER_ITEMS = [
  { value: ACTIVITY_FILTER_ALL, label: "All actions" },
  ...(Object.keys(ACTIVITY_EVENT_META) as TodoActivityKind[]).map((kind) => ({
    value: kind,
    label: ACTIVITY_EVENT_META[kind].label,
  })),
];

export const ACTIVITY_STATUS_FILTER_ITEMS = [
  { value: ACTIVITY_FILTER_ALL, label: "Any status" },
  ...TODO_STATUS_WORKFLOW_ORDER.map((value) => ({
    value,
    label: STATUS_LABELS[value],
  })),
];

export const ACTIVITY_PRIORITY_FILTER_ITEMS = [
  { value: ACTIVITY_FILTER_ALL, label: "Any priority" },
  ...TODO_PRIORITY_WORKFLOW_ORDER.map((value) => ({
    value,
    label: PRIORITY_LABELS[value],
  })),
];

export type ActivityKindFilter = TodoActivityKind | null;
export type ActivityStatusFilter = TodoStatus | null;
export type ActivityPriorityFilter = TodoPriority | null;
