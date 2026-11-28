"use client";

import { ActivityIcon, RotateCcwIcon, SearchXIcon } from "lucide-react";
import type { ReactNode } from "react";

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
import {
  TODO_TABLE_PLACEHOLDER_INNER_CLASS,
  TODO_TABLE_PLACEHOLDER_MIN_HEIGHT_CLASS,
} from "@/modules/todo/presentation/constants/layout";
import { TodoErrorState } from "@/modules/todo/presentation/states/todo-error-state";

export function activityPageErrorDescription(message: string): string {
  if (message === "Internal Server Error") {
    return "Something went wrong on the server. Try again in a moment.";
  }
  return message;
}

type ActivityPageStateFrameProps = {
  children: ReactNode;
  className?: string;
};

export function ActivityPageStateFrame({
  children,
  className,
}: ActivityPageStateFrameProps) {
  return (
    <div
      className={cn(
        TODO_TABLE_PLACEHOLDER_INNER_CLASS,
        TODO_TABLE_PLACEHOLDER_MIN_HEIGHT_CLASS,
        "flex-1 px-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

type ActivityFeedErrorStateProps = {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
};

export function ActivityFeedErrorState({
  message,
  onRetry,
  retrying,
}: ActivityFeedErrorStateProps) {
  return (
    <ActivityPageStateFrame>
      <TodoErrorState
        actions={
          <Button
            disabled={retrying}
            loading={retrying}
            onClick={onRetry}
            size="sm"
            variant="outline"
          >
            <RotateCcwIcon aria-hidden className="size-4" />
            Try again
          </Button>
        }
        className="w-full max-w-md border-0 py-0"
        description={activityPageErrorDescription(message)}
        title="Could not load activity"
        variant="panel"
      />
    </ActivityPageStateFrame>
  );
}

type ActivityFeedEmptyStateProps = {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  actionsDisabled?: boolean;
};

export function ActivityFeedEmptyState({
  hasActiveFilters,
  onClearFilters,
  actionsDisabled = false,
}: ActivityFeedEmptyStateProps) {
  return (
    <ActivityPageStateFrame>
      <Empty className="w-full max-w-md border-0 py-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            {hasActiveFilters ? (
              <SearchXIcon aria-hidden />
            ) : (
              <ActivityIcon aria-hidden />
            )}
          </EmptyMedia>
          <EmptyTitle>
            {hasActiveFilters ? "No matching activity" : "No activity yet"}
          </EmptyTitle>
          <EmptyDescription>
            {hasActiveFilters
              ? "Try different filters or clear them to see more events."
              : "Creates, edits, archives, and deletes on todos will appear here."}
          </EmptyDescription>
        </EmptyHeader>
        {hasActiveFilters ? (
          <EmptyContent>
            <Button
              disabled={actionsDisabled}
              onClick={onClearFilters}
              size="sm"
              variant="outline"
            >
              <SearchXIcon aria-hidden className="size-4" />
              Clear filters
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    </ActivityPageStateFrame>
  );
}

type ActivityStatsErrorStateProps = {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export function ActivityStatsErrorState({
  message,
  onRetry,
  retrying,
}: ActivityStatsErrorStateProps) {
  return (
    <TodoErrorState
      actions={
        onRetry ? (
          <Button
            disabled={retrying}
            loading={retrying}
            onClick={onRetry}
            size="sm"
            variant="outline"
          >
            <RotateCcwIcon aria-hidden className="size-4" />
            Retry
          </Button>
        ) : undefined
      }
      className="border-0 px-4 py-8 sm:py-10"
      description={activityPageErrorDescription(message)}
      title="Could not load activity stats"
      variant="panel"
    />
  );
}
