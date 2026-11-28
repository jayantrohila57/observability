"use client";

import { RotateCcwIcon } from "lucide-react";

import PageHeader from "@/components/layout/page-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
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
    <PageHeader
      action={
        <div className="flex items-center gap-2">
          <Button onClick={reset} size="sm" variant="outline">
            <RotateCcwIcon aria-hidden="true" className="size-4" />
            Try again
          </Button>
          <ThemeToggle />
        </div>
      }
      description={
        error.message || "Something went wrong while loading this page."
      }
      title="Todos"
    >
      <TodoScreenContent>
        <TodoStatsCards loading stats={null} />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TodoListCardSkeleton />
        </div>
      </TodoScreenContent>
    </PageHeader>
  );
}
