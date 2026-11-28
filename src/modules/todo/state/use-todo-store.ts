import { orpcTodoRepository } from "../application/repositories/orpc-todo.repository";
import { createTodoStore } from "./create-todo-store";

export const useTodoStore = createTodoStore({
  repository: orpcTodoRepository,
});
