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
  list(query: TodoListQuery): Promise<TodoListPage>;
  stats(): Promise<TodoStatsSnapshot>;
  create(input: TodoFormValues): Promise<Todo>;
  update(id: string, data: UpdateTodoPayload): Promise<Todo>;
  delete(id: string): Promise<void>;
}
