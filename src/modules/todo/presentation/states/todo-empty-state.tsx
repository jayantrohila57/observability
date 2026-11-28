"use client";

import { ListTodoIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

type TodoEmptyStateProps = {
  hasActiveFilters: boolean;
  onCreate: () => void;
  onClearFilters: () => void;
  actionsDisabled: boolean;
  className?: string;
};

export function TodoEmptyState({
  hasActiveFilters,
  onCreate,
  onClearFilters,
  actionsDisabled,
  className,
}: TodoEmptyStateProps) {
  return (
    <Empty className={cn("border-0", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          {hasActiveFilters ? (
            <SearchXIcon aria-hidden="true" />
          ) : (
            <ListTodoIcon aria-hidden="true" />
          )}
        </EmptyMedia>
        <EmptyTitle>
          {hasActiveFilters ? "No matching todos" : "No todos yet"}
        </EmptyTitle>
        <EmptyDescription>
          {hasActiveFilters
            ? "Try different filters or clear them to see more todos."
            : "Create your first task to get started."}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {hasActiveFilters ? (
          <Button
            disabled={actionsDisabled}
            onClick={onClearFilters}
            size="sm"
            variant="outline"
          >
            <SearchXIcon className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        ) : (
          <Button disabled={actionsDisabled} onClick={onCreate} size="sm">
            <PlusIcon className="size-4" aria-hidden="true" />
            Create Todo
          </Button>
        )}
      </EmptyContent>
    </Empty>
  );
}
