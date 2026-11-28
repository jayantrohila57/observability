"use client";

import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { todoListScopeSchema } from "../../application/todo-list-scope";
import { DEFAULT_PAGE_SIZE } from "../../domain/todo.constants";
import { useTodoListCardState } from "../hooks/use-todo-list-card-state";
import { TodoEmptyState } from "../states/todo-empty-state";
import { TodoErrorState } from "../states/todo-error-state";
import { TodoTableLoadingRows } from "../states/todo-table-loading-rows";
import { TodoInsightSheet } from "../todo-insight-sheet";
import { TodoToolbar } from "../todo-toolbar";
import { TodoFloatingPanelShell } from "./todo-floating-panel-shell";
import {
  TODO_LIST_TABLE_HEADER_IDLE,
  TodoListTableFooter,
  TodoTableBodyArea,
} from "./todo-list-table-layout";
import { TodoTablePlaceholder } from "./todo-table-placeholder";
import { TodoTableRow } from "./todo-table-row";
import { TodoToolbarSkeleton } from "./todo-toolbar-skeleton";

export function TodoListCard() {
  const {
    actionsDisabled,
    changeStatus,
    patchTodo,
    clearListFilters,
    footer,
    hasActiveFilters,
    isFetching,
    isPending,
    items,
    listError,
    openCreate,
    openEdit,
    openInsight,
    requestDelete,
    requestRestore,
    listScope,
    retryList,
    showEmpty,
    selectedIds,
    showError,
    tableHeader,
    toggleSelection,
    pageSize,
  } = useTodoListCardState();

  return (
    <TodoFloatingPanelShell fill innerClassName="overflow-hidden">
      <header className="flex shrink-0 border-b border-border/70 bg-card px-4 py-3">
        {isPending ? <TodoToolbarSkeleton /> : <TodoToolbar />}
      </header>

      <div className="flex min-h-0 flex-1 flex-col bg-card">
        <TodoTableBodyArea
          ariaBusy={isFetching}
          dimmed={isFetching && !isPending}
          header={tableHeader}
        >
          {isPending ? (
            <TodoTableLoadingRows rowCount={pageSize} />
          ) : showError && listError ? (
            <TodoTablePlaceholder>
              <TodoErrorState
                className="w-full max-w-md border-0 py-0"
                description={listError}
                title={
                  listScope === todoListScopeSchema.archived
                    ? "Could not load archive"
                    : "Could not load todos"
                }
                variant="panel"
                actions={
                  <Button
                    disabled={isFetching}
                    loading={isFetching}
                    onClick={() => void retryList()}
                    size="sm"
                    variant="outline"
                  >
                    <RotateCcwIcon aria-hidden="true" className="size-4" />
                    Retry
                  </Button>
                }
              />
            </TodoTablePlaceholder>
          ) : showEmpty ? (
            <TodoTablePlaceholder>
              <TodoEmptyState
                actionsDisabled={actionsDisabled}
                className="w-full max-w-md border-0 py-0"
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearListFilters}
                archiveView={listScope === todoListScopeSchema.archived}
                onCreate={
                  listScope === todoListScopeSchema.active
                    ? openCreate
                    : undefined
                }
              />
            </TodoTablePlaceholder>
          ) : (
            items.map((todo) => (
              <TodoTableRow
                actionsDisabled={actionsDisabled}
                key={todo.id}
                listScope={listScope}
                onChangePriority={
                  listScope === todoListScopeSchema.active
                    ? (priority) => void patchTodo(todo.id, { priority })
                    : undefined
                }
                onChangeStatus={
                  listScope === todoListScopeSchema.active
                    ? (status) => void changeStatus(todo.id, status)
                    : undefined
                }
                onDelete={() => requestDelete([todo.id])}
                onEdit={
                  listScope === todoListScopeSchema.active
                    ? () => openEdit(todo)
                    : undefined
                }
                onRestore={() => requestRestore([todo.id])}
                onToggle={(checked) => toggleSelection(todo.id, checked)}
                onViewActivity={() => openInsight(todo.id, "activity")}
                onViewAudit={() => openInsight(todo.id, "audit")}
                onViewInfo={() => openInsight(todo.id, "info")}
                selected={selectedIds.includes(todo.id)}
                todo={todo}
              />
            ))
          )}
        </TodoTableBodyArea>
      </div>

      <footer className="shrink-0 border-t border-border/70 bg-muted/15 px-4 py-3">
        <TodoListTableFooter footer={footer} />
      </footer>

      <TodoInsightSheet />
    </TodoFloatingPanelShell>
  );
}

export function TodoListCardSkeleton() {
  return (
    <TodoFloatingPanelShell fill innerClassName="overflow-hidden">
      <header className="flex shrink-0 border-b border-border/70 bg-card px-4 py-3">
        <TodoToolbarSkeleton />
      </header>
      <div className="flex min-h-0 flex-1 flex-col bg-card">
        <TodoTableBodyArea header={TODO_LIST_TABLE_HEADER_IDLE}>
          <TodoTableLoadingRows rowCount={DEFAULT_PAGE_SIZE} />
        </TodoTableBodyArea>
      </div>
      <footer className="shrink-0 border-t border-border/70 bg-muted/15 px-4 py-3">
        <TodoListTableFooter footer={{ mode: "loading" }} />
      </footer>
    </TodoFloatingPanelShell>
  );
}
