"use client";

import { TodoListCard } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsSection } from "./components/todo-stats-section";
import { useTodoPageEffects } from "./hooks/use-todo-page-effects";
import { TodoBulkConfirmDialog } from "./todo-bulk-confirm-dialog";
import { TodoDeleteDialog } from "./todo-delete-dialog";
import { TodoEditorSheet } from "./todo-editor-sheet";

function TodoPageContent() {
  useTodoPageEffects();

  return (
    <>
      <TodoScreenContent>
        <TodoStatsSection />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TodoListCard />
        </div>
      </TodoScreenContent>

      <TodoEditorSheet />
      <TodoBulkConfirmDialog />
      <TodoDeleteDialog />
    </>
  );
}

export function TodoPage() {
  return <TodoPageContent />;
}
