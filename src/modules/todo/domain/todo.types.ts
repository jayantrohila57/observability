import type { Todo } from "@/db/schema";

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
  | "createdAt"
  | "dueDate"
  | "priority"
  | "status"
  | "title";

export type TodoListSortOrder = "asc" | "desc";

export type TodoStats = {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
};

export type TodoStatsTrends = Record<keyof TodoStats, number[]>;

export type TodoStatsSnapshot = {
  counts: TodoStats;
  trends: TodoStatsTrends;
};

export type TodoListQuery = {
  page: number;
  limit: number;
  search?: string;
  status?: TodoStatus;
  priority?: TodoPriority;
  dueFrom?: string;
  dueTo?: string;
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
};
