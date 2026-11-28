"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Timeline } from "@/components/ui/timeline";
import type { TodoActivityEvent } from "@/db/schema";
import { cn } from "@/lib/utils";
import { TodoFloatingPanelShell } from "@/modules/todo/presentation/components/todo-floating-panel-shell";
import { TODO_TABLE_SCROLL_CLASS } from "@/modules/todo/presentation/constants/layout";
import { client } from "@/orpc/client";

import { ActivityFeedMonthGroups } from "./activity-feed-month-groups";
import { ActivityFeedSkeletonRow } from "./activity-feed-skeleton-row";
import {
  type ActivityListFilters,
  ActivityToolbar,
  EMPTY_ACTIVITY_FILTERS,
} from "./activity-toolbar";
import {
  ActivityFeedEmptyState,
  ActivityFeedErrorState,
} from "./states/activity-page-states";

type FeedState = {
  items: TodoActivityEvent[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
};

const INITIAL: FeedState = {
  items: [],
  page: 1,
  totalPages: 1,
  loading: true,
  error: null,
};

type ActivityFeedProps = {
  filters: ActivityListFilters;
  debouncedSearch: string;
  onFiltersChange: (filters: ActivityListFilters) => void;
};

export function ActivityFeed({
  filters,
  debouncedSearch,
  onFiltersChange,
}: ActivityFeedProps) {
  const [state, setState] = useState<FeedState>(INITIAL);

  const loadPage = useCallback(
    async (
      page: number,
      append: boolean,
      query: ActivityListFilters,
      search: string,
    ) => {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      try {
        const result = await client.activity.list({
          page,
          limit: 50,
          occurredFrom: query.dateRange?.from,
          occurredTo: query.dateRange?.to,
          search: search || undefined,
          kind: query.kind ?? undefined,
          status: query.status ?? undefined,
          priority: query.priority ?? undefined,
        });
        setState((prev) => ({
          items: append ? [...prev.items, ...result.items] : result.items,
          page: result.page,
          totalPages: result.totalPages,
          loading: false,
          error: null,
        }));
      } catch (cause) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error:
            cause instanceof Error ? cause.message : "Unable to load activity.",
        }));
      }
    },
    [],
  );

  useEffect(() => {
    void loadPage(1, false, filters, debouncedSearch);
  }, [filters, debouncedSearch, loadPage]);

  const canLoadMore = state.page < state.totalPages && !state.loading;
  const hasFilter =
    debouncedSearch.length > 0 ||
    filters.kind !== null ||
    filters.status !== null ||
    filters.priority !== null ||
    filters.dateRange !== null;

  return (
    <TodoFloatingPanelShell fill innerClassName="overflow-hidden">
      <header className="flex shrink-0 border-b border-border/70 bg-card px-5 py-3.5">
        <ActivityToolbar
          disabled={state.loading && state.items.length === 0}
          filters={filters}
          onClearAll={() => onFiltersChange(EMPTY_ACTIVITY_FILTERS)}
          onDateRangeChange={(dateRange) =>
            onFiltersChange({ ...filters, dateRange })
          }
          onKindChange={(kind) => onFiltersChange({ ...filters, kind })}
          onSearchChange={(search) => onFiltersChange({ ...filters, search })}
          onPriorityChange={(priority) =>
            onFiltersChange({ ...filters, priority })
          }
          onStatusChange={(status) => onFiltersChange({ ...filters, status })}
        />
      </header>

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto",
          TODO_TABLE_SCROLL_CLASS,
        )}
      >
        {state.error && state.items.length === 0 ? (
          <ActivityFeedErrorState
            message={state.error}
            onRetry={() => void loadPage(1, false, filters, debouncedSearch)}
            retrying={state.loading}
          />
        ) : state.loading && state.items.length === 0 ? (
          <ActivityFeedSkeleton />
        ) : state.items.length === 0 ? (
          <ActivityFeedEmptyState
            actionsDisabled={state.loading}
            hasActiveFilters={hasFilter}
            onClearFilters={() => onFiltersChange(EMPTY_ACTIVITY_FILTERS)}
          />
        ) : (
          <ActivityFeedMonthGroups items={state.items} />
        )}
      </div>
      {canLoadMore || (state.loading && state.items.length > 0) ? (
        <footer className="flex shrink-0 justify-center border-t border-border/70 bg-muted/15 px-4 py-3">
          <Button
            disabled={state.loading || !canLoadMore}
            onClick={() =>
              void loadPage(state.page + 1, true, filters, debouncedSearch)
            }
            size="sm"
            variant="outline"
          >
            {state.loading && state.items.length > 0 ? "Loading…" : "Load more"}
          </Button>
        </footer>
      ) : null}
    </TodoFloatingPanelShell>
  );
}

function ActivityFeedSkeleton() {
  const rowKeys = Array.from(
    { length: 8 },
    (_, index) => `activity-skeleton-${index}`,
  );

  return (
    <Timeline aria-hidden className="px-5 pt-3">
      {rowKeys.map((rowKey) => (
        <ActivityFeedSkeletonRow key={rowKey} />
      ))}
    </Timeline>
  );
}
