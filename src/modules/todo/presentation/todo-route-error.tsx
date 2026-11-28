"use client";

import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { TodoListCardSkeleton } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsCards } from "./components/todo-stats-cards";

type TodoRouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export function TodoRouteError({ error, reset }: TodoRouteErrorProps) {
  return (
    <TodoScreenContent>
      <div
        className="flex shrink-0 flex-col gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        role="alert"
      >
        <p className="font-medium text-sm">Could not load todos</p>
        <p className="text-muted-foreground text-sm">
          {error.message || "Something went wrong while loading this page."}
        </p>
        <div>
          <Button onClick={reset} size="sm" variant="outline">
            <RotateCcwIcon aria-hidden className="size-4" />
            Try again
          </Button>
        </div>
      </div>
      <TodoStatsCards loading stats={null} />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <TodoListCardSkeleton />
      </div>
    </TodoScreenContent>
  );
}
