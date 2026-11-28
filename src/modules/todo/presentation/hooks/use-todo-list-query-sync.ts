"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useShallow } from "zustand/react/shallow";

import {
  listUrlStateMatchesInput,
  pickListQueryUrlState,
  serializeListTodoQuery,
  type TodoListQueryUrlState,
} from "../../application/list-todo-query-url";
import { parseListTodoQuery } from "../../application/parse-list-todo-query";
import { useTodoListStoreApi } from "../todo-list-store-context";
import { useTodoListStore } from "./use-todo-list-store";

function pickListQueryFromStore(state: {
  page: number;
  pageSize: TodoListQueryUrlState["pageSize"];
  debouncedSearch: string;
  statusFilter: TodoListQueryUrlState["statusFilter"];
  priorityFilter: TodoListQueryUrlState["priorityFilter"];
  dueDateRangeFilter: TodoListQueryUrlState["dueDateRangeFilter"];
  overdueFilter: TodoListQueryUrlState["overdueFilter"];
  priorityBandFilter: TodoListQueryUrlState["priorityBandFilter"];
  sortBy: TodoListQueryUrlState["sortBy"];
  sortOrder: TodoListQueryUrlState["sortOrder"];
}): TodoListQueryUrlState {
  return pickListQueryUrlState({
    page: state.page,
    pageSize: state.pageSize,
    debouncedSearch: state.debouncedSearch,
    statusFilter: state.statusFilter,
    priorityFilter: state.priorityFilter,
    dueDateRangeFilter: state.dueDateRangeFilter,
    overdueFilter: state.overdueFilter,
    priorityBandFilter: state.priorityBandFilter,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  });
}

export function useTodoListQuerySync() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const useStore = useTodoListStoreApi();

  const hydrateListQuery = useTodoListStore((state) => state.hydrateListQuery);
  const fetchList = useTodoListStore((state) => state.fetchList);
  const fetchStats = useTodoListStore((state) => state.fetchStats);

  const listQuery = useTodoListStore(
    useShallow((state) => pickListQueryFromStore(state)),
  );

  const bootstrapped = useRef(false);
  const applyingFromUrl = useRef(false);
  const urlSyncReady = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const parsed = parseListTodoQuery(params);
    const current = pickListQueryFromStore(useStore.getState());

    if (!bootstrapped.current) {
      if (parsed.ok && !listUrlStateMatchesInput(current, parsed.data)) {
        hydrateListQuery(parsed.data);
      }
      bootstrapped.current = true;
      urlSyncReady.current = false;
      void Promise.all([fetchList(), fetchStats()]).finally(() => {
        urlSyncReady.current = true;
      });
      return;
    }

    if (parsed.ok && !listUrlStateMatchesInput(current, parsed.data)) {
      applyingFromUrl.current = true;
      hydrateListQuery(parsed.data);
      applyingFromUrl.current = false;
      void fetchList();
    }
  }, [
    searchParams,
    hydrateListQuery,
    fetchList,
    fetchStats,
    useStore.getState,
  ]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: listQuery re-runs when store list filters change
  useEffect(() => {
    if (
      !bootstrapped.current ||
      applyingFromUrl.current ||
      !urlSyncReady.current
    ) {
      return;
    }

    const nextQuery = serializeListTodoQuery(
      pickListQueryFromStore(useStore.getState()),
    );
    const currentQuery = searchParams.toString();

    if (nextQuery === currentQuery) {
      return;
    }

    const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(href, { scroll: false });
  }, [listQuery, pathname, router, searchParams]);
}
