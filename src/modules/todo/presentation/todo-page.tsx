"use client";

import { ListTodoIcon } from "lucide-react";

import PageHeader from "@/components/layout/page-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";

import { TodoListCard } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsSection } from "./components/todo-stats-section";
import { useTodoPageEffects } from "./hooks/use-todo-page-effects";
import { TodoBulkConfirmDialog } from "./todo-bulk-confirm-dialog";
import { TodoDeleteDialog } from "./todo-delete-dialog";
import { TodoEditorSheet } from "./todo-editor-sheet";

export function TodoPage() {
  useTodoPageEffects();

  return (
    <PageHeader
      action={<ThemeToggle />}
      description="Manage your todos"
      title={
        <span className="inline-flex items-center gap-2">
          <ListTodoIcon aria-hidden className="size-5 opacity-80" />
          Todos
        </span>
      }
    >
      <TodoScreenContent>
        <TodoStatsSection />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TodoListCard />
        </div>
      </TodoScreenContent>

      <TodoEditorSheet />
      <TodoBulkConfirmDialog />
      <TodoDeleteDialog />
    </PageHeader>
  );
}
