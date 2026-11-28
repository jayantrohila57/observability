import { orpcTodoRepositoryArchived } from "../application/repositories/orpc-todo.repository";
import { todoListScopeSchema } from "../application/todo-list-scope";
import { createTodoStore } from "./create-todo-store";

export const useArchiveStore = createTodoStore({
  repository: orpcTodoRepositoryArchived,
  listScope: todoListScopeSchema.archived,
  enableStats: true,
});
