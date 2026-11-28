"use client";

import { Trash2Icon, XIcon } from "lucide-react";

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
  selectDeleteDialogOpen,
} from "../state/todo.selectors";
import { useTodoStore } from "../state/use-todo-store";

export function TodoDeleteDialog() {
  const open = useTodoStore(selectDeleteDialogOpen);
  const count = useTodoStore((state) => state.pendingDeleteIds.length);
  const bulkLoading = useTodoStore((state) => state.bulkLoading);
  const dismissDeleteDialog = useTodoStore(
    (state) => state.dismissDeleteDialog,
  );
  const confirmDelete = useTodoStore((state) => state.confirmDelete);
  const actionsDisabled = useTodoStore(selectActionsDisabled);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          dismissDeleteDialog();
        }
      }}
    >
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Trash2Icon aria-hidden className="size-5 text-destructive" />
            Delete {count === 1 ? "todo" : "todos"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Permanently delete {count} {count === 1 ? "task" : "tasks"}? This
            action cannot be undone.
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
            onClick={() => void confirmDelete()}
            variant="destructive"
          >
            <Trash2Icon className="size-4" /> Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
