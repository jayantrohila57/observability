import { AlignLeftIcon, CalendarIcon, ListTodoIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  displayDueDate,
  isDueDateOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../../domain/todo.constants";
import type { Todo, TodoPriority, TodoStatus } from "../../domain/todo.types";
import { isTerminalTodoStatus } from "../../domain/todo-enums";
import { TodoPriorityIcon, TodoStatusIcon } from "./todo-icons";
import { TodoTableTextPreview } from "./todo-table-text-preview";

export function TodoTaskCell({ todo }: { todo: Todo }) {
  const isDone = isTerminalTodoStatus(todo.status);

  return (
    <div className="min-w-0 space-y-0.5 py-0.5">
      <TodoTableTextPreview
        className={cn(
          "font-medium text-foreground text-sm",
          isDone && "text-muted-foreground line-through",
        )}
        details={
          <div className="flex flex-wrap items-center gap-1.5">
            <TodoStatusBadge status={todo.status} />
            <TodoPriorityBadge priority={todo.priority} />
            <TodoDueDateCell
              dueDate={todo.dueDate}
              showIcon
              status={todo.status}
            />
          </div>
        }
        previewIcon={ListTodoIcon}
        previewTitle="Task"
        text={todo.title}
      />
      {todo.description ? (
        <div className="md:hidden">
          <TodoTableTextPreview
            className="text-muted-foreground text-xs"
            previewIcon={AlignLeftIcon}
            previewTitle="Description"
            text={todo.description}
          />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 sm:hidden">
        <TodoStatusBadge status={todo.status} />
        <TodoPriorityBadge priority={todo.priority} />
        {todo.dueDate ? (
          <TodoDueDateCell dueDate={todo.dueDate} status={todo.status} />
        ) : null}
      </div>
    </div>
  );
}

export function TodoDescriptionCell({
  description,
  isDone,
}: {
  description: string | null;
  isDone?: boolean;
}) {
  return (
    <TodoTableTextPreview
      className={cn("text-muted-foreground text-sm", isDone && "opacity-80")}
      previewIcon={AlignLeftIcon}
      previewTitle="Description"
      text={description}
    />
  );
}

export function TodoStatusBadge({ status }: { status: TodoStatus }) {
  const label = STATUS_LABELS[status] ?? status;
  return (
    <Badge
      className="inline-flex max-w-full min-w-0 items-center gap-2 font-normal"
      size="lg"
      variant="ghost"
    >
      <TodoStatusIcon status={status} />
      <span className="truncate">{label}</span>
    </Badge>
  );
}

export function TodoPriorityBadge({ priority }: { priority: TodoPriority }) {
  const label = PRIORITY_LABELS[priority] ?? priority;
  return (
    <Badge
      className="inline-flex max-w-full min-w-0 items-center gap-2 font-normal"
      size="lg"
      variant="ghost"
    >
      <TodoPriorityIcon priority={priority} />
      <span className="truncate">{label}</span>
    </Badge>
  );
}

export function TodoDueDateCell({
  dueDate,
  status,
  showIcon = true,
}: {
  dueDate: string | null;
  status: TodoStatus;
  showIcon?: boolean;
}) {
  const overdue = isDueDateOverdue(dueDate, status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm tabular-nums",
        dueDate ? "text-foreground" : "text-muted-foreground",
        overdue && "font-medium text-destructive",
      )}
    >
      {showIcon ? (
        <CalendarIcon
          aria-hidden
          className={cn(
            "size-3.5 shrink-0 opacity-80",
            overdue && "text-destructive",
          )}
        />
      ) : null}
      {displayDueDate(dueDate)}
    </span>
  );
}
