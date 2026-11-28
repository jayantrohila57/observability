"use client";

import {
  ArchiveIcon,
  CalendarIcon,
  CheckIcon,
  CircleDotIcon,
  FlagIcon,
  RotateCcwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { todoListScopeSchema } from "../../application/todo-list-scope";
import {
  STATUS_LABELS,
  TODO_PRIORITIES,
  TODO_STATUSES,
} from "../../domain/todo.constants";
import type { TodoPriority, TodoStatus } from "../../domain/todo.types";
import { isoDateFromCalendarSelection } from "../../domain/todo-dates";
import {
  selectActionsDisabled,
  selectListIsPending,
} from "../../state/todo.selectors";
import type { PendingBulkAction } from "../../state/todo-store.types";
import {
  TODO_FLOATING_SHELL_PILL_INNER_CLASS,
  TODO_FLOATING_SHELL_PILL_OUTER_CLASS,
} from "../constants/floating-shell";
import { TODO_QUICK_ACTION_BUTTON_CLASS } from "../constants/todo-quick-actions";
import { useTodoListStore } from "../hooks/use-todo-list-store";
import {
  TodoPrioritySelectRow,
  TodoStatusSelectRow,
} from "./todo-workflow-select-rows";

type TodoTableSelectionBarProps = {
  className?: string;
};

const actionButtonClass = TODO_QUICK_ACTION_BUTTON_CLASS;

export function TodoTableSelectionBar({
  className,
}: TodoTableSelectionBarProps) {
  const selectedIds = useTodoListStore((state) => state.selectedIds);
  const clearSelection = useTodoListStore((state) => state.clearSelection);
  const requestBulkAction = useTodoListStore(
    (state) => state.requestBulkAction,
  );
  const requestDelete = useTodoListStore((state) => state.requestDelete);
  const requestRestore = useTodoListStore((state) => state.requestRestore);
  const listScope = useTodoListStore((state) => state.listScope);
  const bulkLoading = useTodoListStore((state) => state.bulkLoading);
  const isArchived = listScope === todoListScopeSchema.archived;
  const actionsDisabled = useTodoListStore(selectActionsDisabled);
  const isPending = useTodoListStore(selectListIsPending);
  const [dueOpen, setDueOpen] = useState(false);
  const [pendingDueDate, setPendingDueDate] = useState<Date | undefined>();

  if (isPending || selectedIds.length === 0) {
    return null;
  }

  const count = selectedIds.length;
  const disabled = actionsDisabled || bulkLoading;

  const queueBulk = (action: PendingBulkAction) => {
    requestBulkAction(action);
  };

  const setStatus = (status: TodoStatus) => {
    queueBulk({ kind: "status", status });
  };

  const setPriority = (priority: TodoPriority) => {
    queueBulk({ kind: "priority", priority });
  };

  const applyDueDate = (date: Date | undefined, mode: "set" | "clear") => {
    if (mode === "set" && !date) {
      return;
    }
    queueBulk({
      kind: "dueDate",
      dueDate:
        mode === "clear" || !date ? null : isoDateFromCalendarSelection(date),
    });
    setDueOpen(false);
    setPendingDueDate(undefined);
  };

  const onDuePopoverOpenChange = (open: boolean) => {
    setDueOpen(open);
    if (!open) {
      setPendingDueDate(undefined);
    }
  };

  return (
    <section
      aria-label="Selection actions"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-auto",
          TODO_FLOATING_SHELL_PILL_OUTER_CLASS,
        )}
      >
        <div
          className={cn(
            "flex flex-wrap items-center justify-center gap-1 px-2 py-1.5",
            TODO_FLOATING_SHELL_PILL_INNER_CLASS,
          )}
        >
          <span className="px-2 text-sm font-medium tabular-nums">
            {count} selected
          </span>
          <span
            aria-hidden
            className="hidden h-5 w-px shrink-0 bg-border sm:block"
          />

          {!isArchived ? (
            <>
              <Menu>
                <MenuTrigger
                  render={
                    <Button
                      className={cn(
                        actionButtonClass,
                        "text-blue-600 hover:bg-blue-500/12 dark:text-blue-400",
                      )}
                      disabled={disabled}
                      size="sm"
                      type="button"
                      variant="ghost"
                    />
                  }
                >
                  <CircleDotIcon
                    aria-hidden
                    className="size-4 shrink-0 text-blue-500"
                  />
                  <span className="hidden sm:inline">Status</span>
                </MenuTrigger>
                <MenuPopup align="center" className="min-w-[17.5rem]">
                  {TODO_STATUSES.map((item) => (
                    <MenuItem
                      key={item.value}
                      onClick={(event) => {
                        event.preventDefault();
                        setStatus(item.value);
                      }}
                    >
                      <TodoStatusSelectRow status={item.value} />
                    </MenuItem>
                  ))}
                </MenuPopup>
              </Menu>

              <Menu>
                <MenuTrigger
                  render={
                    <Button
                      className={cn(
                        actionButtonClass,
                        "text-amber-600 hover:bg-amber-500/12 dark:text-amber-400",
                      )}
                      disabled={disabled}
                      size="sm"
                      type="button"
                      variant="ghost"
                    />
                  }
                >
                  <FlagIcon
                    aria-hidden
                    className="size-4 shrink-0 text-amber-500"
                  />
                  <span className="hidden sm:inline">Priority</span>
                </MenuTrigger>
                <MenuPopup align="center" className="min-w-[17.5rem]">
                  {TODO_PRIORITIES.map((item) => (
                    <MenuItem
                      key={item.value}
                      onClick={(event) => {
                        event.preventDefault();
                        setPriority(item.value);
                      }}
                    >
                      <TodoPrioritySelectRow priority={item.value} />
                    </MenuItem>
                  ))}
                </MenuPopup>
              </Menu>

              <Popover onOpenChange={onDuePopoverOpenChange} open={dueOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      className={cn(
                        actionButtonClass,
                        "text-violet-600 hover:bg-violet-500/12 dark:text-violet-400",
                      )}
                      disabled={disabled}
                      size="sm"
                      type="button"
                      variant="ghost"
                    />
                  }
                >
                  <CalendarIcon
                    aria-hidden
                    className="size-4 shrink-0 text-violet-500"
                  />
                  <span className="hidden sm:inline">Due date</span>
                </PopoverTrigger>
                <PopoverPopup align="center" className="w-auto p-0">
                  <Calendar
                    captionLayout="dropdown"
                    mode="single"
                    navLayout="after"
                    onSelect={(date) => setPendingDueDate(date)}
                    selected={pendingDueDate}
                  />
                  <div className="flex flex-col gap-2 border-t p-2">
                    <Button
                      className="w-full"
                      disabled={!pendingDueDate || disabled}
                      onClick={() => applyDueDate(pendingDueDate, "set")}
                      size="sm"
                      type="button"
                    >
                      Apply due date
                    </Button>
                    <Button
                      className="w-full"
                      disabled={disabled}
                      onClick={() => applyDueDate(undefined, "clear")}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      Clear due dates
                    </Button>
                  </div>
                </PopoverPopup>
              </Popover>

              <span
                aria-hidden
                className="hidden h-5 w-px shrink-0 bg-border sm:block"
              />

              <Button
                className={cn(
                  actionButtonClass,
                  "text-emerald-600 hover:bg-emerald-500/12 hover:text-emerald-700 dark:text-emerald-400",
                )}
                disabled={disabled}
                onClick={() => setStatus("done")}
                size="sm"
                title={`Mark as ${STATUS_LABELS.done}`}
                variant="ghost"
              >
                <CheckIcon
                  aria-hidden
                  className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
                <span className="hidden sm:inline">Complete</span>
              </Button>
            </>
          ) : null}

          {isArchived ? (
            <>
              <Button
                className={actionButtonClass}
                disabled={disabled}
                onClick={() => requestRestore([...selectedIds])}
                size="sm"
                variant="ghost"
              >
                <RotateCcwIcon aria-hidden className="size-4 shrink-0" />
                <span className="hidden sm:inline">Restore</span>
              </Button>
              <Button
                className={cn(
                  actionButtonClass,
                  "text-destructive hover:bg-destructive/10",
                )}
                disabled={disabled}
                onClick={() => requestDelete([...selectedIds])}
                size="sm"
                variant="ghost"
              >
                <Trash2Icon
                  aria-hidden
                  className="size-4 shrink-0 text-destructive"
                />
                <span className="hidden sm:inline">Delete permanently</span>
              </Button>
            </>
          ) : (
            <Button
              className={actionButtonClass}
              disabled={disabled}
              onClick={() => requestDelete([...selectedIds])}
              size="sm"
              variant="ghost"
            >
              <ArchiveIcon aria-hidden className="size-4 shrink-0" />
              <span className="hidden sm:inline">Archive</span>
            </Button>
          )}

          <span aria-hidden className="h-5 w-px shrink-0 bg-border" />
          <Button
            aria-label="Clear selection"
            className="size-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            disabled={disabled}
            onClick={clearSelection}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <XIcon aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
