import type { Todo } from "@/db/schema";

import type { ListTodoQuery } from "../todo.schema";

export type { Todo };
export type TodoStatus = Todo["status"];
export type TodoPriority = Todo["priority"];

export type TodoFormValues = Pick<
  Todo,
  "title" | "description" | "status" | "priority" | "dueDate"
>;

export type TodoListPage = {
  items: Todo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type TodoListSortBy =
  | "archivedAt"
  | "createdAt"
  | "dueDate"
  | "priority"
  | "status"
  | "title";

export type TodoListSortOrder = "asc" | "desc";

export type TodoStats = {
  total: number;
  backlog: number;
  todo: number;
  inProgress: number;
  onHold: number;
  blocked: number;
  done: number;
  cancelled: number;
  overdue: number;
  dueToday: number;
  dueNext7Days: number;
  dueLater: number;
  noDueDate: number;
  priorityNone: number;
  priorityLow: number;
  priorityMedium: number;
  priorityHigh: number;
  priorityUrgent: number;
};

export type TodoStatsTrends = Record<keyof TodoStats, number[]>;

export type TodoStatsSnapshot = {
  counts: TodoStats;
  trends: TodoStatsTrends;
};

export type TodoListQuery = ListTodoQuery;
