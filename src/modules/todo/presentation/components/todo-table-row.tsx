"use client";

import {
  ArchiveIcon,
  CheckIcon,
  CircleDotIcon,
  EllipsisIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { todoListScopeSchema } from "../../application/todo-list-scope";
import type { Todo, TodoStatus } from "../../domain/todo.types";
import {
  TODO_TABLE_ROW_MIN_HEIGHT_CLASS,
  TODO_TABLE_SELECT_CELL_CLASS,
} from "../constants/layout";
import {
  TodoDescriptionCell,
  TodoDueDateCell,
  TodoPriorityBadge,
  TodoStatusBadge,
  TodoTaskCell,
} from "./todo-table-cells";

type TodoTableRowProps = {
  todo: Todo;
  selected: boolean;
  actionsDisabled: boolean;
  listScope?: "active" | "archived";
  onToggle: (checked: boolean) => void;
  onEdit?: () => void;
  onChangeStatus?: (status: TodoStatus) => void;
  onDelete: () => void;
  onRestore?: () => void;
};

export function TodoTableRow({
  todo,
  selected,
  actionsDisabled,
  listScope = todoListScopeSchema.active,
  onToggle,
  onEdit,
  onChangeStatus,
  onDelete,
  onRestore,
}: TodoTableRowProps) {
  const isArchived = listScope === todoListScopeSchema.archived;

  return (
    <TableRow
      className={cn(
        "align-top",
        TODO_TABLE_ROW_MIN_HEIGHT_CLASS,
        selected && "bg-muted/30 dark:bg-muted/20",
      )}
      data-state={selected ? "selected" : undefined}
    >
      <TableCell className={TODO_TABLE_SELECT_CELL_CLASS}>
        <Checkbox
          aria-label={`Select ${todo.title}`}
          checked={selected}
          onCheckedChange={(checked) => onToggle(checked === true)}
        />
      </TableCell>
      <TableCell className="whitespace-normal py-3">
        <TodoTaskCell todo={todo} />
      </TableCell>
      <TableCell className="hidden whitespace-normal py-3 md:table-cell">
        <TodoDescriptionCell
          description={todo.description}
          isDone={todo.status === "done"}
        />
      </TableCell>
      <TableCell className="hidden align-middle sm:table-cell">
        <TodoStatusBadge status={todo.status} />
      </TableCell>
      <TableCell className="hidden align-middle md:table-cell">
        <TodoPriorityBadge priority={todo.priority} />
      </TableCell>
      <TableCell className="hidden align-middle lg:table-cell">
        <TodoDueDateCell dueDate={todo.dueDate} status={todo.status} />
      </TableCell>
      <TableCell className="align-middle text-end">
        <Menu>
          <MenuTrigger
            render={
              <Button
                aria-label={`Actions for ${todo.title}`}
                className="size-8 shrink-0"
                disabled={actionsDisabled}
                size="icon"
                variant="ghost"
              />
            }
          >
            <EllipsisIcon className="size-4 shrink-0" />
          </MenuTrigger>
          <MenuPopup align="end">
            {isArchived ? (
              <>
                <MenuItem onClick={onRestore}>
                  <RotateCcwIcon className="size-4" /> Restore
                </MenuItem>
                <MenuSeparator />
                <MenuItem onClick={onDelete} variant="destructive">
                  <Trash2Icon className="size-4" /> Delete permanently
                </MenuItem>
              </>
            ) : (
              <>
                <MenuItem onClick={onEdit}>
                  <PencilIcon className="size-4" /> Edit
                </MenuItem>
                <MenuItem
                  onClick={() =>
                    onChangeStatus?.(todo.status === "done" ? "todo" : "done")
                  }
                >
                  {todo.status === "done" ? (
                    <RotateCcwIcon className="size-4" />
                  ) : (
                    <CheckIcon className="size-4" />
                  )}
                  {todo.status === "done" ? "Reopen" : "Mark complete"}
                </MenuItem>
                {todo.status !== "in_progress" ? (
                  <MenuItem onClick={() => onChangeStatus?.("in_progress")}>
                    <CircleDotIcon className="size-4" /> Move to in progress
                  </MenuItem>
                ) : null}
                <MenuSeparator />
                <MenuItem onClick={onDelete}>
                  <ArchiveIcon className="size-4" /> Archive
                </MenuItem>
              </>
            )}
          </MenuPopup>
        </Menu>
      </TableCell>
    </TableRow>
  );
}
