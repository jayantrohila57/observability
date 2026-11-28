"use client";

import {
  ArchiveIcon,
  CircleDotIcon,
  FlagIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { SheetFooter } from "@/components/ui/sheet";
import { todoListScopeSchema } from "@/modules/todo/application/todo-list-scope";
import {
  TODO_PRIORITIES,
  TODO_STATUSES,
} from "@/modules/todo/domain/todo.constants";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import { selectActionsDisabled } from "@/modules/todo/state/todo.selectors";

import {
  TodoPrioritySelectRow,
  TodoStatusSelectRow,
} from "../components/todo-workflow-select-rows";
import { useTodoListStore } from "../hooks/use-todo-list-store";

type TodoInsightActionsBarProps = {
  todoId: string;
  canEdit: boolean;
  onEdit: () => void;
  onAfterMutation?: () => void;
};

export function TodoInsightActionsBar({
  todoId,
  canEdit,
  onEdit,
  onAfterMutation,
}: TodoInsightActionsBarProps) {
  const listScope = useTodoListStore((state) => state.listScope);
  const bulkLoading = useTodoListStore((state) => state.bulkLoading);
  const rowActionLoading = useTodoListStore((state) => state.rowActionLoading);
  const actionsDisabled = useTodoListStore(selectActionsDisabled);
  const changeStatus = useTodoListStore((state) => state.changeStatus);
  const patchTodo = useTodoListStore((state) => state.patchTodo);
  const requestDelete = useTodoListStore((state) => state.requestDelete);
  const requestRestore = useTodoListStore((state) => state.requestRestore);

  const isArchived = listScope === todoListScopeSchema.archived;
  const disabled = actionsDisabled || bulkLoading || rowActionLoading;

  const after = async (work: Promise<void>) => {
    await work;
    onAfterMutation?.();
  };

  const setStatus = (status: TodoStatus) => {
    void after(changeStatus(todoId, status));
  };

  const setPriority = (priority: TodoPriority) => {
    void after(patchTodo(todoId, { priority }));
  };

  return (
    <SheetFooter className="shrink-0 px-5 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-2">
      <div className="flex w-full flex-col gap-2 sm:me-auto sm:w-auto sm:flex-row sm:flex-wrap">
        {!isArchived ? (
          <>
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    className="w-full sm:w-auto"
                    disabled={disabled}
                    size="sm"
                    type="button"
                    variant="outline"
                  />
                }
              >
                <CircleDotIcon aria-hidden className="size-4" />
                Change status
              </MenuTrigger>
              <MenuPopup align="start" className="min-w-[17.5rem]">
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
                    className="w-full sm:w-auto"
                    disabled={disabled}
                    size="sm"
                    type="button"
                    variant="outline"
                  />
                }
              >
                <FlagIcon aria-hidden className="size-4" />
                Change priority
              </MenuTrigger>
              <MenuPopup align="start" className="min-w-[17.5rem]">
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

            <Button
              className="w-full sm:w-auto"
              disabled={disabled}
              onClick={() => requestDelete([todoId])}
              size="sm"
              type="button"
              variant="outline"
            >
              <ArchiveIcon aria-hidden className="size-4" />
              Archive
            </Button>
          </>
        ) : (
          <>
            <Button
              className="w-full sm:w-auto"
              disabled={disabled}
              onClick={() => requestRestore([todoId])}
              size="sm"
              type="button"
              variant="outline"
            >
              <RotateCcwIcon aria-hidden className="size-4" />
              Restore
            </Button>
            <Button
              className="w-full sm:w-auto"
              disabled={disabled}
              onClick={() => requestDelete([todoId])}
              size="sm"
              type="button"
              variant="destructive"
            >
              <Trash2Icon aria-hidden className="size-4" />
              Delete permanently
            </Button>
          </>
        )}
      </div>

      {canEdit ? (
        <Button
          className="w-full shrink-0 sm:w-auto"
          disabled={disabled}
          onClick={onEdit}
          size="sm"
          type="button"
          variant="outline"
        >
          <PencilIcon aria-hidden className="size-4" />
          Edit
        </Button>
      ) : null}
    </SheetFooter>
  );
}
