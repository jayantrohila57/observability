"use client";

import type { ReactNode } from "react";
import { todosPageChrome } from "@/lib/site-metadata";
import { TodoCreateAction } from "@/modules/todo/presentation/todo-create-action";
import { TodoListStoreProvider } from "@/modules/todo/presentation/todo-list-store-context";

import { PageChromeLayout } from "./page-chrome-layout";

type TodosPageChromeProps = {
  children: ReactNode;
};

export function TodosPageChrome({ children }: TodosPageChromeProps) {
  return (
    <TodoListStoreProvider>
      <PageChromeLayout
        action={<TodoCreateAction />}
        description={todosPageChrome.description}
        title={todosPageChrome.title}
      >
        {children}
      </PageChromeLayout>
    </TodoListStoreProvider>
  );
}
