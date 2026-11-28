"use client";

import { useCallback, useEffect, useState } from "react";

import { client } from "@/orpc/client";

import type {
  ActivityStats,
  ActivityStatsTrends,
} from "../../domain/activity.types";
import type { ActivityListFilters } from "../activity-toolbar";
import { activityStatsQueryFromFilters } from "../domain/activity-stats-query";

type ActivityStatsState = {
  stats: ActivityStats | null;
  statsTrends: ActivityStatsTrends | null;
  loading: boolean;
  error: string | null;
};

const INITIAL: ActivityStatsState = {
  stats: null,
  statsTrends: null,
  loading: true,
  error: null,
};

export function useActivityStats(
  filters: ActivityListFilters,
  debouncedSearch: string,
) {
  const [state, setState] = useState<ActivityStatsState>(INITIAL);

  const load = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      loading: true,
      error: null,
    }));

    try {
      const snapshot = await client.activity.stats(
        activityStatsQueryFromFilters(filters, debouncedSearch),
      );
      setState({
        stats: snapshot.counts,
        statsTrends: snapshot.trends,
        loading: false,
        error: null,
      });
    } catch (cause) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error:
          cause instanceof Error
            ? cause.message
            : "Unable to load activity statistics.",
      }));
    }
  }, [debouncedSearch, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    ...state,
    retry: load,
    showSkeleton:
      state.loading && (state.stats === null || state.statsTrends === null),
  };
}
