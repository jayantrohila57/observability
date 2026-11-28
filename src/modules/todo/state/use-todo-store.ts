import { orpcTodoRepository } from "../application/repositories/orpc-todo.repository";
import { todoListScopeSchema } from "../application/todo-list-scope";
import { createTodoStore } from "./create-todo-store";

export const useTodoStore = createTodoStore({
  repository: orpcTodoRepository,
  listScope: todoListScopeSchema.active,
  enableStats: true,
});
