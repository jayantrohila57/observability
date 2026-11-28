"use client";

import { RotateCcwIcon, XIcon } from "lucide-react";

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

import {
  selectActionsDisabled,
  selectRestoreDialogOpen,
} from "../state/todo.selectors";
import { useTodoListStore } from "./hooks/use-todo-list-store";

export function TodoRestoreDialog() {
  const open = useTodoListStore(selectRestoreDialogOpen);
  const count = useTodoListStore((state) => state.pendingRestoreIds.length);
  const bulkLoading = useTodoListStore((state) => state.bulkLoading);
  const dismissRestoreDialog = useTodoListStore(
    (state) => state.dismissRestoreDialog,
  );
  const confirmRestore = useTodoListStore((state) => state.confirmRestore);
  const actionsDisabled = useTodoListStore(selectActionsDisabled);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          dismissRestoreDialog();
        }
      }}
    >
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <RotateCcwIcon aria-hidden className="size-5" />
            Restore {count === 1 ? "todo" : "todos"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Restored {count === 1 ? "task" : "tasks"} return to the active list
            with the same status, priority, and due date.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose
            render={<Button disabled={bulkLoading} variant="outline" />}
          >
            <XIcon className="size-4" aria-hidden="true" />
            Cancel
          </AlertDialogClose>
          <Button
            disabled={actionsDisabled}
            loading={bulkLoading}
            onClick={() => void confirmRestore()}
          >
            <RotateCcwIcon className="size-4" /> Restore
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
