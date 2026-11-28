import type {
  Todo,
  TodoFormValues,
  TodoListPage,
  TodoListQuery,
  TodoStatsSnapshot,
  TodoStatus,
} from "../../domain/todo.types";

export type UpdateTodoPayload = Partial<TodoFormValues> & {
  status?: TodoStatus;
};

export interface TodoRepository {
  /** Active todos only (`archivedAt` is null). */
  listActive(query: TodoListQuery): Promise<TodoListPage>;
  /** Archived todos only (`archivedAt` is set). */
  listArchived(query: TodoListQuery): Promise<TodoListPage>;
  stats(): Promise<TodoStatsSnapshot>;
  create(input: TodoFormValues): Promise<Todo>;
  update(id: string, data: UpdateTodoPayload): Promise<Todo>;
  archive(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  permanentDelete(id: string): Promise<void>;
}
