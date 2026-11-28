import type {
  TodoFormValues,
  TodoListSortBy,
  TodoListSortOrder,
  TodoPriority,
  TodoStatus,
} from "./todo.types";

export const DEFAULT_PAGE_SIZE = 20;

/** @deprecated Use `DEFAULT_PAGE_SIZE`. */
export const PAGE_SIZE = DEFAULT_PAGE_SIZE;

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export type TodoPageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export const SEARCH_DEBOUNCE_MS = 300;

export const DEFAULT_LIST_SORT = {
  sortBy: "createdAt",
  sortOrder: "desc",
} as const satisfies {
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
};

export const DEFAULT_ARCHIVE_LIST_SORT = {
  sortBy: "archivedAt",
  sortOrder: "desc",
} as const satisfies {
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
};

export const TODO_LIST_SORT_ITEMS = [
  {
    label: "Newest first",
    value: "createdAt:desc",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  {
    label: "Oldest first",
    value: "createdAt:asc",
    sortBy: "createdAt",
    sortOrder: "asc",
  },
  {
    label: "Due date (soonest)",
    value: "dueDate:asc",
    sortBy: "dueDate",
    sortOrder: "asc",
  },
  {
    label: "Due date (latest)",
    value: "dueDate:desc",
    sortBy: "dueDate",
    sortOrder: "desc",
  },
  {
    label: "Priority (high first)",
    value: "priority:desc",
    sortBy: "priority",
    sortOrder: "desc",
  },
  {
    label: "Priority (low first)",
    value: "priority:asc",
    sortBy: "priority",
    sortOrder: "asc",
  },
  {
    label: "Title (A–Z)",
    value: "title:asc",
    sortBy: "title",
    sortOrder: "asc",
  },
  {
    label: "Title (Z–A)",
    value: "title:desc",
    sortBy: "title",
    sortOrder: "desc",
  },
] as const satisfies readonly {
  label: string;
  value: string;
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
}[];

export function listSortValue(
  sortBy: TodoListSortBy,
  sortOrder: TodoListSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

/** First sort direction when a column header is activated. */
export const TODO_COLUMN_DEFAULT_SORT_ORDER = {
  title: "asc",
  status: "asc",
  priority: "desc",
  dueDate: "asc",
  createdAt: "desc",
  archivedAt: "desc",
} as const satisfies Record<TodoListSortBy, TodoListSortOrder>;

/** Select value meaning “no filter” for list toolbar filters. */
export const LIST_FILTER_ALL = "__all__" as const;

export const TODO_STATUSES: { label: string; value: TodoStatus }[] = [
  { label: "To do", value: "todo" },
  { label: "In progress", value: "in_progress" },
  { label: "Done", value: "done" },
];

export const TODO_PRIORITIES: { label: string; value: TodoPriority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

export const TODO_STATUS_FILTER_ITEMS = [
  { label: "Any status", value: LIST_FILTER_ALL },
  ...TODO_STATUSES,
] as const;

export const TODO_PRIORITY_FILTER_ITEMS = [
  { label: "Any priority", value: LIST_FILTER_ALL },
  ...TODO_PRIORITIES,
] as const;

export const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export const STATUS_ICON_COLORS: Record<TodoStatus, string> = {
  todo: "text-muted-foreground",
  in_progress: "text-blue-500",
  done: "text-emerald-500",
};

export const PRIORITY_LABELS: Record<TodoPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const PRIORITY_ICON_COLORS: Record<TodoPriority, string> = {
  low: "text-muted-foreground",
  medium: "text-amber-500",
  high: "text-rose-500",
};

export const EMPTY_TODO_FORM: TodoFormValues = {
  title: "",
  description: null,
  status: "todo",
  priority: "medium",
  dueDate: null,
};

export { displayDueDate, isDueDateOverdue } from "./todo-dates";
