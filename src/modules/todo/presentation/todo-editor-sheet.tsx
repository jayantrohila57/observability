"use client";

import { PencilIcon, PlusIcon } from "lucide-react";

import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet";

import { useTodoStore } from "../state/use-todo-store";
import { TODO_SIDE_SHEET_POPUP_CLASS } from "./constants/todo-sheet";
import { TodoForm } from "./todo-form";

export function TodoEditorSheet() {
  const editorOpen = useTodoStore((state) => state.editorOpen);
  const editing = useTodoStore((state) => state.editing);
  const setEditorOpen = useTodoStore((state) => state.setEditorOpen);

  return (
    <Sheet open={editorOpen} onOpenChange={setEditorOpen}>
      <SheetPopup className={TODO_SIDE_SHEET_POPUP_CLASS} variant="inset">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {editing ? (
              <PencilIcon aria-hidden className="size-5 opacity-80" />
            ) : (
              <PlusIcon aria-hidden className="size-5 opacity-80" />
            )}
            {editing ? "Edit Todo" : "Create Todo"}
          </SheetTitle>
          <SheetDescription>
            {editing
              ? "Update the task details."
              : "Add a new task to your list."}
          </SheetDescription>
        </SheetHeader>
        <TodoForm />
      </SheetPopup>
    </Sheet>
  );
}
