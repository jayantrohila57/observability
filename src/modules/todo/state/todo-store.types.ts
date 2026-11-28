import type {
  TodoRepository,
  UpdateTodoPayload,
} from "../application/ports/todo.repository";
import type { TodoListScope } from "../application/todo-list-scope";
import type { TodoPageSize } from "../domain/todo.constants";
import type {
  Todo,
  TodoFormValues,
  TodoListSortBy,
  TodoListSortOrder,
  TodoPriority,
  TodoStats,
  TodoStatsTrends,
  TodoStatus,
} from "../domain/todo.types";
import type { TodoDueDateRange } from "../domain/todo-due-date-range";
import type { TodoFormFieldErrors } from "../domain/todo-form.validation";
import type { TodoInsightTab } from "../domain/todo-insight";
import type { TodoListPriorityBand } from "../domain/todo-list-priority-band";
import type { ListTodoQuery } from "../todo.schema";

export type TodoStoreDeps = {
  repository: TodoRepository;
  listScope: TodoListScope;
  enableStats?: boolean;
};

export type FetchListOptions = {
  refreshStats?: boolean;
};

export type StatsSlice = {
  stats: TodoStats | null;
  statsTrends: TodoStatsTrends | null;
  statsError: string | null;
  statsLoading: boolean;
  fetchStats: () => Promise<void>;
  retryStats: () => Promise<void>;
};

export type ListSlice = {
  search: string;
  debouncedSearch: string;
  statusFilter: TodoStatus | null;
  priorityFilter: TodoPriority | null;
  priorityBandFilter: TodoListPriorityBand | null;
  dueDateRangeFilter: TodoDueDateRange | null;
  overdueFilter: boolean;
  sortBy: TodoListSortBy;
  sortOrder: TodoListSortOrder;
  pageSize: TodoPageSize;
  page: number;
  items: Todo[];
  total: number;
  totalPages: number;
  listLoading: boolean;
  listFetching: boolean;
  listError: string | null;
  setSearch: (value: string) => void;
  setStatusFilter: (value: TodoStatus | null) => void;
  setPriorityFilter: (value: TodoPriority | null) => void;
  setPriorityBandFilter: (value: TodoListPriorityBand | null) => void;
  setDueDateRangeFilter: (value: TodoDueDateRange | null) => void;
  setOverdueFilter: (value: boolean) => void;
  toggleOverdueFilter: () => void;
  setListSort: (sortBy: TodoListSortBy, sortOrder: TodoListSortOrder) => void;
  toggleListSort: (sortBy: TodoListSortBy) => void;
  setPageSize: (pageSize: TodoPageSize) => void;
  clearListFilters: () => void;
  setPage: (page: number) => void;
  hydrateListQuery: (input: ListTodoQuery) => void;
  fetchList: (options?: FetchListOptions) => Promise<void>;
  retryList: () => Promise<void>;
};

export type PendingBulkAction =
  | { kind: "status"; status: TodoStatus }
  | { kind: "priority"; priority: TodoPriority }
  | { kind: "dueDate"; dueDate: string | null };

export type SelectionSlice = {
  listScope: TodoListScope;
  selectedIds: string[];
  pendingDeleteIds: string[];
  pendingRestoreIds: string[];
  pendingBulkAction: PendingBulkAction | null;
  toggleSelection: (id: string, checked: boolean) => void;
  toggleAllOnPage: (checked: boolean) => void;
  clearSelection: () => void;
  requestDelete: (ids: string[]) => void;
  dismissDeleteDialog: () => void;
  requestRestore: (ids: string[]) => void;
  dismissRestoreDialog: () => void;
  requestBulkAction: (action: PendingBulkAction) => void;
  dismissBulkDialog: () => void;
  confirmBulkAction: () => Promise<void>;
};

export type InsightSlice = {
  insightOpen: boolean;
  insightTodoId: string | null;
  insightTab: TodoInsightTab;
  openInsight: (todoId: string, tab?: TodoInsightTab) => void;
  closeInsight: () => void;
  setInsightOpen: (open: boolean) => void;
  setInsightTab: (tab: TodoInsightTab) => void;
};

export type EditorSlice = {
  editorOpen: boolean;
  editing: Todo | null;
  formValues: TodoFormValues;
  formFieldErrors: TodoFormFieldErrors;
  formError: string | null;
  formSaving: boolean;
  openCreate: () => void;
  openEdit: (todo: Todo) => void;
  closeEditor: () => void;
  setEditorOpen: (open: boolean) => void;
  updateFormField: <K extends keyof TodoFormValues>(
    field: K,
    value: TodoFormValues[K],
  ) => void;
  submitForm: () => Promise<void>;
};

export type MutationsSlice = {
  actionError: string | null;
  clearActionError: () => void;
  bulkLoading: boolean;
  rowActionLoading: boolean;
  changeStatus: (id: string, status: TodoStatus) => Promise<void>;
  patchTodo: (id: string, data: UpdateTodoPayload) => Promise<void>;
  bulkUpdateSelected: (data: UpdateTodoPayload) => Promise<void>;
  confirmDelete: () => Promise<void>;
  confirmRestore: () => Promise<void>;
};

export type TodoStore = StatsSlice &
  ListSlice &
  SelectionSlice &
  InsightSlice &
  EditorSlice &
  MutationsSlice;
