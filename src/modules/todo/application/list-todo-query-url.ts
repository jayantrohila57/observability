import {
  DEFAULT_LIST_SORT,
  DEFAULT_PAGE_SIZE,
  type TodoPageSize,
} from "../domain/todo.constants";
import type {
  TodoListSortBy,
  TodoListSortOrder,
  TodoPriority,
  TodoStatus,
} from "../domain/todo.types";
import type { TodoDueDateRange } from "../domain/todo-due-date-range";
import type { TodoListPriorityBand } from "../domain/todo-list-priority-band";
import type { ListTodoQuery } from "../todo.schema";

export type TodoListQueryUrlState = {
  page: number;
  pageSize: TodoPageSize;
  debouncedSearch: string;
  statusFilter: TodoStatus | null;
  priorityFilter: TodoPriority | null;
  dueDateRangeFilter: TodoDueDateRange | null;
  overdueFilter: boolean;
  priorityBandFilter: TodoListPriorityBand | null;
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
};

function dueRangeFromInput(input: ListTodoQuery): TodoDueDateRange | null {
  if (input.dueFrom && input.dueTo) {
    return { from: input.dueFrom, to: input.dueTo };
  }
  return null;
}

function dueRangesEqual(
  a: TodoDueDateRange | null,
  b: TodoDueDateRange | null,
): boolean {
  if (a === null && b === null) {
    return true;
  }
  if (a === null || b === null) {
    return false;
  }
  return a.from === b.from && a.to === b.to;
}

export function pickListQueryUrlState(state: TodoListQueryUrlState) {
  return state;
}

export function listTodoInputToUrlState(
  input: ListTodoQuery,
): TodoListQueryUrlState {
  return {
    page: input.page,
    pageSize: input.limit as TodoPageSize,
    debouncedSearch: input.search?.trim() ?? "",
    statusFilter: input.status ?? null,
    priorityFilter: input.priority ?? null,
    dueDateRangeFilter: dueRangeFromInput(input),
    overdueFilter: input.overdue ?? false,
    priorityBandFilter: input.priorityBand ?? null,
    sortBy: input.sortBy,
    sortOrder: input.sortOrder,
  };
}

export function listUrlStateMatchesInput(
  state: TodoListQueryUrlState,
  input: ListTodoQuery,
): boolean {
  return (
    state.page === input.page &&
    state.pageSize === input.limit &&
    state.debouncedSearch === (input.search?.trim() ?? "") &&
    state.statusFilter === (input.status ?? null) &&
    state.priorityFilter === (input.priority ?? null) &&
    dueRangesEqual(state.dueDateRangeFilter, dueRangeFromInput(input)) &&
    state.overdueFilter === (input.overdue ?? false) &&
    state.priorityBandFilter === (input.priorityBand ?? null) &&
    state.sortBy === input.sortBy &&
    state.sortOrder === input.sortOrder
  );
}

/** Builds query string without defaults (empty string = no params). */
export function serializeListTodoQuery(state: TodoListQueryUrlState): string {
  const params = new URLSearchParams();

  if (state.page !== 1) {
    params.set("page", String(state.page));
  }
  if (state.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("limit", String(state.pageSize));
  }
  if (state.debouncedSearch) {
    params.set("search", state.debouncedSearch);
  }
  if (state.statusFilter) {
    params.set("status", state.statusFilter);
  }
  if (state.priorityFilter) {
    params.set("priority", state.priorityFilter);
  }
  if (state.dueDateRangeFilter) {
    const { from, to } = state.dueDateRangeFilter;
    params.set("dueFrom", from);
    params.set("dueTo", to);
    if (from === to) {
      params.set("dueDate", from);
    }
  }
  if (state.overdueFilter) {
    params.set("overdue", "1");
  }
  if (state.priorityBandFilter) {
    params.set("priorityBand", state.priorityBandFilter);
  }
  if (state.sortBy !== DEFAULT_LIST_SORT.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_LIST_SORT.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }

  return params.toString();
}
