"use client";

import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  type LucideIcon,
} from "lucide-react";

import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import type {
  TodoListSortBy,
  TodoListSortOrder,
} from "../../domain/todo.types";

type TodoTableSortableHeadProps = {
  sortBy: TodoListSortBy;
  activeSortBy: TodoListSortBy;
  activeSortOrder: TodoListSortOrder;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  className?: string;
  onToggle: (sortBy: TodoListSortBy) => void;
};

function SortDirectionIcon({
  active,
  order,
}: {
  active: boolean;
  order: TodoListSortOrder;
}) {
  if (!active) {
    return (
      <ArrowUpDownIcon
        aria-hidden
        className="size-3.5 shrink-0 text-muted-foreground/45"
      />
    );
  }

  const DirectionIcon = order === "asc" ? ArrowUpIcon : ArrowDownIcon;

  return (
    <DirectionIcon
      aria-hidden
      className="size-3.5 shrink-0 text-foreground opacity-90"
    />
  );
}

export function TodoTableSortableHead({
  sortBy,
  activeSortBy,
  activeSortOrder,
  disabled,
  icon: Icon,
  label,
  className,
  onToggle,
}: TodoTableSortableHeadProps) {
  const isActive = activeSortBy === sortBy;

  return (
    <TableHead
      aria-sort={
        isActive
          ? activeSortOrder === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={cn("align-middle", className)}
    >
      <button
        aria-label={`Sort by ${label}${isActive ? `, ${activeSortOrder === "asc" ? "ascending" : "descending"}` : ""}`}
        className={cn(
          "inline-flex w-full max-w-full items-center gap-1.5 rounded-md py-0.5 text-start text-sm font-medium transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          isActive
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
          disabled && "pointer-events-none opacity-50",
        )}
        disabled={disabled}
        onClick={() => onToggle(sortBy)}
        type="button"
      >
        <Icon
          aria-hidden
          className={cn(
            "size-3.5 shrink-0",
            isActive ? "text-foreground opacity-90" : "opacity-70",
          )}
        />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <SortDirectionIcon active={isActive} order={activeSortOrder} />
      </button>
    </TableHead>
  );
}
