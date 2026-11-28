import type { LucideIcon } from "lucide-react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  MinusIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  PRIORITY_ICON_COLORS,
  STATUS_ICON_COLORS,
} from "../../domain/todo.constants";
import type { TodoPriority, TodoStatus } from "../../domain/todo.types";

export const TODO_STATUS_ICON: Record<TodoStatus, LucideIcon> = {
  todo: CircleIcon,
  in_progress: CircleDotIcon,
  done: CircleCheckIcon,
};

export const TODO_PRIORITY_ICON: Record<TodoPriority, LucideIcon> = {
  low: ArrowDownIcon,
  medium: MinusIcon,
  high: ArrowUpIcon,
};

const iconClassName = "size-3.5 shrink-0 opacity-90";

export function TodoStatusIcon({
  status,
  className,
}: {
  status: TodoStatus;
  className?: string;
}) {
  const Icon = TODO_STATUS_ICON[status];
  return (
    <Icon
      aria-hidden
      className={cn(iconClassName, STATUS_ICON_COLORS[status], className)}
    />
  );
}

export function TodoPriorityIcon({
  priority,
  className,
}: {
  priority: TodoPriority;
  className?: string;
}) {
  const Icon = TODO_PRIORITY_ICON[priority];
  return (
    <Icon
      aria-hidden
      className={cn(iconClassName, PRIORITY_ICON_COLORS[priority], className)}
    />
  );
}
