"use client";

import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { selectActionsDisabled } from "../state/todo.selectors";
import { useTodoStore } from "../state/use-todo-store";

export function TodoCreateAction() {
  const openCreate = useTodoStore((state) => state.openCreate);
  const actionsDisabled = useTodoStore(selectActionsDisabled);

  return (
    <Button disabled={actionsDisabled} onClick={openCreate} size="sm">
      <PlusIcon aria-hidden className="size-4 shrink-0" />
      Create Todo
    </Button>
  );
}
