import { useTodoListQuerySync } from "./use-todo-list-query-sync";

export function useTodoPageEffects() {
  useTodoListQuerySync();
}
