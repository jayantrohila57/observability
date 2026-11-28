"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LoaderCircleIcon,
} from "lucide-react";
import type { ReactNode, UIEvent } from "react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody } from "@/components/ui/table";
import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import type { TodoPageSize } from "../../domain/todo.constants";
import {
  DEFAULT_LIST_SORT,
  PAGE_SIZE_OPTIONS,
} from "../../domain/todo.constants";
import type {
  TodoListSortBy,
  TodoListSortOrder,
} from "../../domain/todo.types";
import {
  TODO_TABLE_ELEMENT_CLASS,
  TODO_TABLE_SCROLL_CLASS,
} from "../constants/layout";
import { TODO_TOOLBAR_CONTROL_SURFACE_CLASS } from "../constants/toolbar";
import { TODO_TABLE_COLGROUP, TodoTableHeader } from "./todo-table-chrome";
import { TodoTableSelectionBar } from "./todo-table-selection-bar";

export type TodoListTableHeaderState = {
  allSelected: boolean;
  someSelected: boolean;
  selectAllDisabled?: boolean;
  sortBy?: TodoListSortBy;
  sortOrder?: TodoListSortOrder;
  columnSortDisabled?: boolean;
  onToggleAll: (checked: boolean) => void;
  onToggleColumnSort?: (sortBy: TodoListSortBy) => void;
};

export type TodoListTableFooterState =
  | { mode: "loading" }
  | {
      mode: "pagination";
      total: number;
      pageCount: number;
      page: number;
      pageSize: TodoPageSize;
      totalPages: number;
      isFetching: boolean;
      onPageSizeChange: (pageSize: TodoPageSize) => void;
      onPrevious: () => void;
      onNext: () => void;
    };

type TodoTableBodyAreaProps = {
  header: TodoListTableHeaderState;
  children: ReactNode;
  ariaBusy?: boolean;
  className?: string;
  dimmed?: boolean;
};

function syncHorizontalScroll(
  source: HTMLDivElement,
  target: HTMLDivElement | null,
) {
  if (!target || target.scrollLeft === source.scrollLeft) {
    return;
  }
  target.scrollLeft = source.scrollLeft;
}

export function TodoTableBodyArea({
  header,
  children,
  ariaBusy,
  className,
  dimmed,
}: TodoTableBodyAreaProps) {
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);

  const onBodyScroll = (event: UIEvent<HTMLDivElement>) => {
    syncHorizontalScroll(event.currentTarget, headerScrollRef.current);
  };

  return (
    <div
      aria-busy={ariaBusy}
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-hidden",
        className,
      )}
      data-slot="todo-table-body"
    >
      <div
        className="shrink-0 overflow-x-hidden overflow-y-hidden border-b border-border bg-card"
        data-slot="todo-table-header-scroll"
        ref={headerScrollRef}
      >
        <table className={TODO_TABLE_ELEMENT_CLASS} data-slot="table">
          {TODO_TABLE_COLGROUP}
          <TodoTableHeader
            allSelected={header.allSelected}
            columnSortDisabled={header.columnSortDisabled}
            onToggleAll={header.onToggleAll}
            onToggleColumnSort={header.onToggleColumnSort}
            selectAllDisabled={header.selectAllDisabled}
            someSelected={header.someSelected}
            sortBy={header.sortBy}
            sortOrder={header.sortOrder}
          />
        </table>
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-x-auto overflow-y-auto",
          TODO_TABLE_SCROLL_CLASS,
          dimmed && "opacity-95",
        )}
        data-slot="todo-table-scroll"
        onScroll={onBodyScroll}
        ref={bodyScrollRef}
      >
        <table className={TODO_TABLE_ELEMENT_CLASS} data-slot="table">
          {TODO_TABLE_COLGROUP}
          <TableBody>{children}</TableBody>
        </table>
      </div>
      <TodoTableSelectionBar />
    </div>
  );
}

export function TodoListTableFooter({
  footer,
}: {
  footer: TodoListTableFooterState;
}) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-3 sm:min-h-10 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      {footer.mode === "loading" ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-5 w-32 rounded-sm" />
            <Skeleton className="h-5 w-28 rounded-sm" />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Skeleton className="h-8 w-[6.5rem] rounded-lg" />
            <Skeleton className="h-8 w-36 rounded-lg" />
          </div>
        </>
      ) : (
        <>
          <div
            aria-live="polite"
            className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
          >
            <p>
              <span className="font-medium text-foreground tabular-nums">
                {formatIntegerCount(footer.total)}
              </span>{" "}
              {footer.total === 1 ? "todo" : "todos"}
            </p>
            <span
              aria-hidden
              className="hidden h-3.5 w-px bg-border sm:block"
            />
            <p>
              <span className="font-medium text-foreground tabular-nums">
                {formatIntegerCount(footer.pageCount)}
              </span>{" "}
              on this page
            </p>
            {footer.isFetching ? (
              <>
                <span
                  aria-hidden
                  className="hidden h-3.5 w-px bg-border sm:block"
                />
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <LoaderCircleIcon
                    aria-hidden
                    className="size-3 shrink-0 animate-spin"
                  />
                  Updating
                </span>
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:shrink-0">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="whitespace-nowrap">Rows</span>
              <Select
                disabled={footer.isFetching}
                items={PAGE_SIZE_OPTIONS.map((size) => ({
                  label: String(size),
                  value: String(size),
                }))}
                onValueChange={(value) => {
                  if (!value) {
                    return;
                  }
                  const parsed = Number(value);
                  if (
                    (PAGE_SIZE_OPTIONS as readonly number[]).includes(parsed)
                  ) {
                    footer.onPageSizeChange(parsed as TodoPageSize);
                  }
                }}
                value={String(footer.pageSize)}
              >
                <SelectTrigger
                  aria-label="Rows per page"
                  className={cn(
                    TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
                    "w-[4.25rem] min-w-0",
                  )}
                  size="sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup alignItemWithTrigger={false}>
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>
            <nav
              aria-label="Pagination"
              className="inline-flex items-center gap-0.5 rounded-lg border border-input bg-background p-0.5 shadow-xs/5 dark:bg-input/32"
            >
              <Button
                aria-label="Previous page"
                className="h-7 min-h-7 w-7 min-w-7 px-0 sm:w-auto sm:min-w-0 sm:px-2"
                disabled={footer.page <= 1 || footer.isFetching}
                onClick={footer.onPrevious}
                size="sm"
                variant="ghost"
              >
                <ChevronLeftIcon className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Prev</span>
              </Button>
              <span className="min-w-[4.75rem] px-1 text-center text-sm tabular-nums text-muted-foreground">
                {footer.page}
                <span className="text-muted-foreground/60"> / </span>
                {formatIntegerCount(footer.totalPages)}
              </span>
              <Button
                aria-label="Next page"
                className="h-7 min-h-7 w-7 min-w-7 px-0 sm:w-auto sm:min-w-0 sm:px-2"
                disabled={footer.page >= footer.totalPages || footer.isFetching}
                onClick={footer.onNext}
                size="sm"
                variant="ghost"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRightIcon className="size-4" aria-hidden="true" />
              </Button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}

export const TODO_LIST_TABLE_HEADER_IDLE: TodoListTableHeaderState = {
  allSelected: false,
  columnSortDisabled: true,
  onToggleAll: () => undefined,
  selectAllDisabled: true,
  someSelected: false,
  sortBy: DEFAULT_LIST_SORT.sortBy,
  sortOrder: DEFAULT_LIST_SORT.sortOrder,
};
