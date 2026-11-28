"use client";

import type { TodoStore } from "../../state/todo-store.types";
import { useTodoListStoreApi } from "../todo-list-store-context";

export function useTodoListStore<T>(selector: (state: TodoStore) => T): T {
  const useStore = useTodoListStoreApi();
  return useStore(selector);
}

export function useTodoListStoreGetState() {
  const useStore = useTodoListStoreApi();
  return useStore.getState;
}
