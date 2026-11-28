import { TodoListCardSkeleton } from "./components/todo-list-card";
import { TodoScreenContent } from "./components/todo-screen-content";
import { TodoStatsCards } from "./components/todo-stats-cards";

export function ArchivePageSkeleton() {
  return (
    <TodoScreenContent>
      <TodoStatsCards loading stats={null} />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <TodoListCardSkeleton />
      </div>
    </TodoScreenContent>
  );
}
