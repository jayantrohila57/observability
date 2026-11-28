"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { StoreApi, UseBoundStore } from "zustand";

import type { TodoStore } from "../state/todo-store.types";
import { useTodoStore } from "../state/use-todo-store";

export type TodoListStoreHook = UseBoundStore<StoreApi<TodoStore>>;

const TodoListStoreContext = createContext<TodoListStoreHook | null>(null);

type TodoListStoreProviderProps = {
  children: ReactNode;
  useStore?: TodoListStoreHook;
};

export function TodoListStoreProvider({
  children,
  useStore = useTodoStore,
}: TodoListStoreProviderProps) {
  return (
    <TodoListStoreContext.Provider value={useStore}>
      {children}
    </TodoListStoreContext.Provider>
  );
}

export function useTodoListStoreApi(): TodoListStoreHook {
  return useContext(TodoListStoreContext) ?? useTodoStore;
}
