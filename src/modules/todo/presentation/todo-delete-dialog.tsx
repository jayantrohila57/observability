"use client";

import { ArchiveIcon, Trash2Icon, XIcon } from "lucide-react";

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

import { todoListScopeSchema } from "../application/todo-list-scope";
import {
  selectActionsDisabled,
  selectDeleteDialogOpen,
} from "../state/todo.selectors";
import { useTodoListStore } from "./hooks/use-todo-list-store";

export function TodoDeleteDialog() {
  const open = useTodoListStore(selectDeleteDialogOpen);
  const count = useTodoListStore((state) => state.pendingDeleteIds.length);
  const listScope = useTodoListStore((state) => state.listScope);
  const bulkLoading = useTodoListStore((state) => state.bulkLoading);
  const dismissDeleteDialog = useTodoListStore(
    (state) => state.dismissDeleteDialog,
  );
  const confirmDelete = useTodoListStore((state) => state.confirmDelete);
  const actionsDisabled = useTodoListStore(selectActionsDisabled);
  const isPermanent = listScope === todoListScopeSchema.archived;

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
            {isPermanent ? (
              <Trash2Icon aria-hidden className="size-5 text-destructive" />
            ) : (
              <ArchiveIcon aria-hidden className="size-5 text-foreground" />
            )}
            {isPermanent
              ? `Permanently delete ${count === 1 ? "todo" : "todos"}?`
              : `Archive ${count === 1 ? "todo" : "todos"}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isPermanent
              ? `This removes ${count} archived ${count === 1 ? "task" : "tasks"} from the system. This cannot be undone.`
              : `Archived todos keep their status and details. You can restore them later from Archive.`}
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
            variant={isPermanent ? "destructive" : "default"}
          >
            {isPermanent ? (
              <>
                <Trash2Icon className="size-4" /> Delete permanently
              </>
            ) : (
              <>
                <ArchiveIcon className="size-4" /> Archive
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
