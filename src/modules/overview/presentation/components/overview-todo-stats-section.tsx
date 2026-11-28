"use client";

import { useEffect } from "react";
import { useTodoListStore } from "@/modules/todo/presentation/hooks/use-todo-list-store";
import { useTodoStore } from "@/modules/todo/state/use-todo-store";
import { OverviewTodoStatsCards } from "./overview-todo-stats-cards";

export function OverviewTodoStatsSection() {
  const fetchStats = useTodoStore((state) => state.fetchStats);

  const stats = useTodoListStore((state) => state.stats);
  const statsTrends = useTodoListStore((state) => state.statsTrends);
  const statsError = useTodoListStore((state) => state.statsError);
  const statsLoading = useTodoListStore((state) => state.statsLoading);
  const retryStats = useTodoListStore((state) => state.retryStats);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  return (
    <div className="shrink-0 overflow-visible">
      <OverviewTodoStatsCards
        error={statsError}
        loading={statsLoading && (stats === null || statsTrends === null)}
        onRetry={() => void retryStats()}
        retrying={statsLoading}
        stats={stats}
        statsTrends={statsTrends}
      />
    </div>
  );
}
