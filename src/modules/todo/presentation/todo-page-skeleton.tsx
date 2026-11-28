import PageHeader from "@/components/layout/page-header";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";

import { TodoListCardSkeleton } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsCards } from "./components/todo-stats-cards";

export function TodoPageSkeleton() {
  return (
    <PageHeader
      action={<ThemeToggle />}
      description={<Skeleton className="h-4 w-40" />}
      title={<Skeleton className="h-9 w-24" />}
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
