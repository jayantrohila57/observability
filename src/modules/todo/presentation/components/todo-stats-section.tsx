"use client";

import { useTodoStore } from "../../state/use-todo-store";
import { TodoStatsCards } from "./todo-stats-cards";

export function TodoStatsSection() {
  const stats = useTodoStore((state) => state.stats);
  const statsTrends = useTodoStore((state) => state.statsTrends);
  const statsError = useTodoStore((state) => state.statsError);
  const statsLoading = useTodoStore((state) => state.statsLoading);
  const retryStats = useTodoStore((state) => state.retryStats);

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
