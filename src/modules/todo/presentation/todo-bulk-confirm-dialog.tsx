"use client";

import {
  CalendarIcon,
  CheckIcon,
  CircleDotIcon,
  FlagIcon,
  XIcon,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import { PRIORITY_LABELS, STATUS_LABELS } from "../domain/todo.constants";
import { displayDueDate } from "../domain/todo-dates";
import {
  selectActionsDisabled,
  selectBulkDialogOpen,
} from "../state/todo.selectors";
import type { PendingBulkAction } from "../state/todo-store.types";
import { useTodoListStore } from "./hooks/use-todo-list-store";

function bulkActionTitle(action: PendingBulkAction, _count: number): string {
  switch (action.kind) {
    case "status":
      return `Set status to ${STATUS_LABELS[action.status]}?`;
    case "priority":
      return `Set priority to ${PRIORITY_LABELS[action.priority]}?`;
    case "dueDate":
      return action.dueDate ? "Set due date?" : "Clear due dates?";
  }
}

function bulkActionDescription(
  action: PendingBulkAction,
  count: number,
): string {
  const noun = count === 1 ? "task" : "tasks";
  switch (action.kind) {
    case "status":
      return `Update status to “${STATUS_LABELS[action.status]}” for ${count} selected ${noun}. Only status will change.`;
    case "priority":
      return `Update priority to “${PRIORITY_LABELS[action.priority]}” for ${count} selected ${noun}. Only priority will change.`;
    case "dueDate":
      return action.dueDate
        ? `Set due date to ${displayDueDate(action.dueDate)} for ${count} selected ${noun}. Only the due date will change.`
        : `Remove due dates from ${count} selected ${noun}. Only the due date will change.`;
  }
}

function BulkActionIcon({ action }: { action: PendingBulkAction }) {
  switch (action.kind) {
    case "status":
      if (action.status === "done") {
        return (
          <CheckIcon
            aria-hidden
            className="size-5 text-emerald-600 dark:text-emerald-400"
          />
        );
      }
      return <CircleDotIcon aria-hidden className="size-5 text-blue-500" />;
    case "priority":
      return <FlagIcon aria-hidden className="size-5 text-amber-500" />;
    case "dueDate":
      return <CalendarIcon aria-hidden className="size-5 text-violet-500" />;
  }
}

export function TodoBulkConfirmDialog() {
  const open = useTodoListStore(selectBulkDialogOpen);
  const action = useTodoListStore((state) => state.pendingBulkAction);
  const selectedCount = useTodoListStore((state) => state.selectedIds.length);
  const bulkLoading = useTodoListStore((state) => state.bulkLoading);
  const dismissBulkDialog = useTodoListStore(
    (state) => state.dismissBulkDialog,
  );
  const confirmBulkAction = useTodoListStore(
    (state) => state.confirmBulkAction,
  );
  const actionsDisabled = useTodoListStore(selectActionsDisabled);

  if (!action) {
    return null;
  }

  const count = selectedCount;

  return (
    <AlertDialog
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          dismissBulkDialog();
        }
      }}
      open={open}
    >
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <BulkActionIcon action={action} />
            {bulkActionTitle(action, count)}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {bulkActionDescription(action, count)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose
            render={<Button disabled={bulkLoading} variant="outline" />}
          >
            <XIcon aria-hidden className="size-4" />
            Cancel
          </AlertDialogClose>
          <Button
            disabled={actionsDisabled}
            loading={bulkLoading}
            onClick={() => void confirmBulkAction()}
          >
            Confirm
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
