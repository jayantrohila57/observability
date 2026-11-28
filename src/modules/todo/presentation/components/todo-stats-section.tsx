"use client";

import { useTodoListStore } from "../hooks/use-todo-list-store";
import { TodoStatsCards } from "./todo-stats-cards";

export function TodoStatsSection() {
  const stats = useTodoListStore((state) => state.stats);
  const statsTrends = useTodoListStore((state) => state.statsTrends);
  const statsError = useTodoListStore((state) => state.statsError);
  const statsLoading = useTodoListStore((state) => state.statsLoading);
  const retryStats = useTodoListStore((state) => state.retryStats);

  return (
    <TodoStatsCards
      error={statsError}
      loading={statsLoading && (stats === null || statsTrends === null)}
      onRetry={() => void retryStats()}
      retrying={statsLoading}
      stats={stats}
      statsTrends={statsTrends}
    />
  );
}
