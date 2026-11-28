"use client";

import { useEffect, useState } from "react";

import { SEARCH_DEBOUNCE_MS } from "@/modules/todo/domain/todo.constants";
import { TodoScreenContent } from "@/modules/todo/presentation/components/todo-screen-content";

import { ActivityFeed } from "./activity-feed";
import {
  type ActivityListFilters,
  EMPTY_ACTIVITY_FILTERS,
} from "./activity-toolbar";
import { ActivityStatsCards } from "./components/activity-stats-cards";
import { useActivityListQuerySync } from "./hooks/use-activity-list-query-sync";
import { useActivityStats } from "./hooks/use-activity-stats";

export function ActivityScreen() {
  const [filters, setFilters] = useState<ActivityListFilters>(
    EMPTY_ACTIVITY_FILTERS,
  );
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useActivityListQuerySync({
    debouncedSearch,
    filters,
    onFiltersChange: setFilters,
  });

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(filters.search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [filters.search]);

  const activityStats = useActivityStats(filters, debouncedSearch);

  return (
    <TodoScreenContent>
      <ActivityStatsCards
        error={activityStats.error}
        filters={filters}
        loading={activityStats.showSkeleton}
        onFiltersChange={setFilters}
        onRetry={() => void activityStats.retry()}
        retrying={activityStats.loading}
        stats={activityStats.stats}
        statsTrends={activityStats.statsTrends}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <ActivityFeed
          debouncedSearch={debouncedSearch}
          filters={filters}
          onFiltersChange={setFilters}
        />
      </div>
    </TodoScreenContent>
  );
}
