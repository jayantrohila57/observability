"use client";

import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useTodoListStore } from "../hooks/use-todo-list-store";
import { TodoErrorState } from "./todo-error-state";

type TodoActionAlertProps = {
  /** Compact banner inside the table frame, above the grid. */
  variant?: "inline" | "table-banner";
};

export function TodoActionAlert({ variant = "inline" }: TodoActionAlertProps) {
  const message = useTodoListStore((state) => state.actionError);
  const clearActionError = useTodoListStore((state) => state.clearActionError);

  if (!message) {
    return null;
  }

  return (
    <TodoErrorState
      className={cn(variant === "table-banner" && "py-6")}
      description={message}
      title="Action failed"
      variant="inline"
      actions={
        <Button onClick={clearActionError} size="sm" variant="outline">
          <RotateCcwIcon aria-hidden="true" className="size-4" />
          Dismiss
        </Button>
      }
    />
  );
}
