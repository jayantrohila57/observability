"use client";

import { useArchiveStore } from "../state/use-archive-store";
import { TodoListCard } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsSection } from "./components/todo-stats-section";
import { useTodoListQuerySync } from "./hooks/use-todo-list-query-sync";
import { TodoBulkConfirmDialog } from "./todo-bulk-confirm-dialog";
import { TodoDeleteDialog } from "./todo-delete-dialog";
import { TodoListStoreProvider } from "./todo-list-store-context";
import { TodoRestoreDialog } from "./todo-restore-dialog";

function ArchivePageContent() {
  useTodoListQuerySync();

  return (
    <>
      <TodoScreenContent>
        <TodoStatsSection />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TodoListCard />
        </div>
      </TodoScreenContent>

      <TodoBulkConfirmDialog />
      <TodoDeleteDialog />
      <TodoRestoreDialog />
    </>
  );
}

export function ArchivePage() {
  return (
    <TodoListStoreProvider useStore={useArchiveStore}>
      <ArchivePageContent />
    </TodoListStoreProvider>
  );
}
