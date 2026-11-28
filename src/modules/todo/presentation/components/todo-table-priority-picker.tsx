"use client";

import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

import { TODO_PRIORITIES } from "../../domain/todo.constants";
import type { TodoPriority } from "../../domain/todo.types";
import { priorityLabel } from "../../domain/todo-workflow-meta";
import { TodoPriorityBarsIcon } from "./todo-workflow-icons";
import { TodoPrioritySelectRow } from "./todo-workflow-select-rows";

type TodoTablePriorityPickerProps = {
  priority: TodoPriority;
  disabled?: boolean;
  onChange: (priority: TodoPriority) => void;
  className?: string;
};

export function TodoTablePriorityPicker({
  priority,
  disabled,
  onChange,
  className,
}: TodoTablePriorityPickerProps) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            aria-label={`Priority: ${priorityLabel(priority)}. Click to change.`}
            className={cn(
              "h-auto max-w-full min-w-0 gap-1.5 px-2 py-1 font-normal",
              className,
            )}
            disabled={disabled}
            size="sm"
            type="button"
            variant="outline"
          />
        }
      >
        <TodoPriorityBarsIcon priority={priority} size="sm" />
        <span className="min-w-0 truncate text-sm">
          {priorityLabel(priority)}
        </span>
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground opacity-80"
        />
      </MenuTrigger>
      <MenuPopup align="start" className="min-w-[16.5rem]">
        {TODO_PRIORITIES.map((item) => (
          <MenuItem key={item.value} onClick={() => onChange(item.value)}>
            <TodoPrioritySelectRow
              priority={item.value}
              selected={item.value === priority}
            />
          </MenuItem>
        ))}
      </MenuPopup>
    </Menu>
  );
}
