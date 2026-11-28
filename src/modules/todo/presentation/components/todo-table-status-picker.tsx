"use client";

import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

import { TODO_STATUSES } from "../../domain/todo.constants";
import type { TodoStatus } from "../../domain/todo.types";
import { statusLabel } from "../../domain/todo-workflow-meta";
import { TodoStatusSegmentIcon } from "./todo-workflow-icons";
import { TodoStatusSelectRow } from "./todo-workflow-select-rows";

type TodoTableStatusPickerProps = {
  status: TodoStatus;
  disabled?: boolean;
  onChange: (status: TodoStatus) => void;
  className?: string;
};

export function TodoTableStatusPicker({
  status,
  disabled,
  onChange,
  className,
}: TodoTableStatusPickerProps) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            aria-label={`Status: ${statusLabel(status)}. Click to change.`}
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
        <TodoStatusSegmentIcon size="sm" status={status} />
        <span className="min-w-0 truncate text-sm">{statusLabel(status)}</span>
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground opacity-80"
        />
      </MenuTrigger>
      <MenuPopup align="start" className="min-w-[16.5rem]">
        {TODO_STATUSES.map((item) => (
          <MenuItem key={item.value} onClick={() => onChange(item.value)}>
            <TodoStatusSelectRow
              selected={item.value === status}
              status={item.value}
            />
          </MenuItem>
        ))}
      </MenuPopup>
    </Menu>
  );
}
