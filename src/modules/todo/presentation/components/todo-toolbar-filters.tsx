"use client";

import { FlagIcon, ListFilterIcon } from "lucide-react";

import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  LIST_FILTER_ALL,
  PRIORITY_LABELS,
  STATUS_LABELS,
  TODO_PRIORITY_FILTER_ITEMS,
  TODO_STATUS_FILTER_ITEMS,
} from "../../domain/todo.constants";
import type { TodoPriority, TodoStatus } from "../../domain/todo.types";
import { TODO_TOOLBAR_CONTROL_SURFACE_CLASS } from "../constants/toolbar";
import { TodoPriorityIcon, TodoStatusIcon } from "./todo-icons";
import { TodoSelectItemLabel } from "./todo-select-item-label";
import { ToolbarFilterTriggerContent } from "./todo-toolbar-filter-trigger";

type TodoToolbarFiltersProps = {
  disabled: boolean;
  priorityFilter: TodoPriority | null;
  statusFilter: TodoStatus | null;
  onPriorityChange: (value: TodoPriority | null) => void;
  onStatusChange: (value: TodoStatus | null) => void;
};

function isTodoStatus(value: string): value is TodoStatus {
  return value === "todo" || value === "in_progress" || value === "done";
}

function isTodoPriority(value: string): value is TodoPriority {
  return value === "low" || value === "medium" || value === "high";
}

function statusTriggerIcon(statusFilter: TodoStatus | null) {
  if (statusFilter) {
    return <TodoStatusIcon status={statusFilter} />;
  }
  return (
    <ListFilterIcon
      aria-hidden
      className="shrink-0 text-muted-foreground opacity-90"
    />
  );
}

function priorityTriggerIcon(priorityFilter: TodoPriority | null) {
  if (priorityFilter) {
    return <TodoPriorityIcon priority={priorityFilter} />;
  }
  return (
    <FlagIcon
      aria-hidden
      className="shrink-0 text-muted-foreground opacity-90"
    />
  );
}

export function TodoToolbarFilters({
  disabled,
  priorityFilter,
  statusFilter,
  onPriorityChange,
  onStatusChange,
}: TodoToolbarFiltersProps) {
  return (
    <>
      <Select
        disabled={disabled}
        items={TODO_STATUS_FILTER_ITEMS}
        onValueChange={(value) => {
          if (!value || value === LIST_FILTER_ALL) {
            onStatusChange(null);
            return;
          }
          if (isTodoStatus(value)) {
            onStatusChange(value);
          }
        }}
        value={statusFilter ?? LIST_FILTER_ALL}
      >
        <SelectTrigger
          aria-label={
            statusFilter
              ? `Status: ${STATUS_LABELS[statusFilter]}`
              : "Status filter"
          }
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "w-[9.25rem] min-w-0",
          )}
          size="sm"
        >
          <ToolbarFilterTriggerContent icon={statusTriggerIcon(statusFilter)} />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false}>
          {TODO_STATUS_FILTER_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.value === LIST_FILTER_ALL ? (
                <TodoSelectItemLabel
                  icon={
                    <ListFilterIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground opacity-90"
                    />
                  }
                  label={item.label}
                />
              ) : (
                <TodoSelectItemLabel
                  icon={<TodoStatusIcon status={item.value} />}
                  label={item.label}
                />
              )}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>

      <Select
        disabled={disabled}
        items={TODO_PRIORITY_FILTER_ITEMS}
        onValueChange={(value) => {
          if (!value || value === LIST_FILTER_ALL) {
            onPriorityChange(null);
            return;
          }
          if (isTodoPriority(value)) {
            onPriorityChange(value);
          }
        }}
        value={priorityFilter ?? LIST_FILTER_ALL}
      >
        <SelectTrigger
          aria-label={
            priorityFilter
              ? `Priority: ${PRIORITY_LABELS[priorityFilter]}`
              : "Priority filter"
          }
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "w-[9.25rem] min-w-0",
          )}
          size="sm"
        >
          <ToolbarFilterTriggerContent
            icon={priorityTriggerIcon(priorityFilter)}
          />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false}>
          {TODO_PRIORITY_FILTER_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.value === LIST_FILTER_ALL ? (
                <TodoSelectItemLabel
                  icon={
                    <FlagIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground opacity-90"
                    />
                  }
                  label={item.label}
                />
              ) : (
                <TodoSelectItemLabel
                  icon={<TodoPriorityIcon priority={item.value} />}
                  label={item.label}
                />
              )}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </>
  );
}
