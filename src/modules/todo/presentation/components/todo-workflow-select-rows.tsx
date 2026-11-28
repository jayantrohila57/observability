"use client";

import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import type { TodoPriority, TodoStatus } from "../../domain/todo.types";
import {
  PRIORITY_DESCRIPTIONS,
  PRIORITY_LEVEL_FRACTION,
  priorityLabel,
  STATUS_DESCRIPTIONS,
  statusLabel,
} from "../../domain/todo-workflow-meta";
import {
  TodoPriorityBarsIcon,
  TodoStatusSegmentIcon,
} from "./todo-workflow-icons";

type TodoStatusSelectRowProps = {
  status: TodoStatus;
  selected?: boolean;
  className?: string;
};

export function TodoStatusSelectRow({
  status,
  selected,
  className,
}: TodoStatusSelectRowProps) {
  return (
    <span
      className={cn("flex w-full min-w-0 items-center gap-3 py-0.5", className)}
    >
      <TodoStatusSegmentIcon size="md" status={status} />
      <span className="min-w-0 flex-1 text-start">
        <span className="block truncate font-medium text-sm leading-snug">
          {statusLabel(status)}
        </span>
        <span className="block truncate text-muted-foreground text-xs leading-snug">
          {STATUS_DESCRIPTIONS[status]}
        </span>
      </span>
      {selected ? (
        <CheckIcon
          aria-hidden
          className="size-4 shrink-0 text-foreground opacity-80"
        />
      ) : (
        <span aria-hidden className="size-4 shrink-0" />
      )}
    </span>
  );
}

type TodoPrioritySelectRowProps = {
  priority: TodoPriority;
  selected?: boolean;
  className?: string;
};

export function TodoPrioritySelectRow({
  priority,
  selected,
  className,
}: TodoPrioritySelectRowProps) {
  return (
    <span
      className={cn("flex w-full min-w-0 items-center gap-3 py-0.5", className)}
    >
      <TodoPriorityBarsIcon priority={priority} size="md" />
      <span className="min-w-0 flex-1 text-start">
        <span className="block truncate font-medium text-sm leading-snug">
          {priorityLabel(priority)}
        </span>
        <span className="block truncate text-muted-foreground text-xs leading-snug">
          {PRIORITY_DESCRIPTIONS[priority]}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-muted-foreground text-xs tabular-nums">
          {PRIORITY_LEVEL_FRACTION[priority]}
        </span>
        {selected ? (
          <CheckIcon
            aria-hidden
            className="size-4 shrink-0 text-foreground opacity-80"
          />
        ) : null}
      </span>
    </span>
  );
}
