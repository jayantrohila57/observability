"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";

import {
  activityFiltersToUrlState,
  activityUrlStateMatches,
  activityUrlStateToFilters,
  parseActivityListQueryFromParams,
  serializeActivityListQuery,
} from "../../application/activity-list-query-url";
import type { ActivityListFilters } from "../activity-toolbar";

type Options = {
  filters: ActivityListFilters;
  debouncedSearch: string;
  onFiltersChange: (filters: ActivityListFilters) => void;
};

export function useActivityListQuerySync({
  filters,
  debouncedSearch,
  onFiltersChange,
}: Options) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const bootstrapped = useRef(false);
  const applyingFromUrl = useRef(false);
  const allowUrlPush = useRef(false);
  const lastPushedQuery = useRef<string | null>(null);
  const filtersRef = useRef(filters);
  const debouncedSearchRef = useRef(debouncedSearch);
  const searchParamsRef = useRef(searchParams);

  filtersRef.current = filters;
  debouncedSearchRef.current = debouncedSearch;
  searchParamsRef.current = searchParams;

  const serializedUrlState = useMemo(
    () =>
      serializeActivityListQuery(
        activityFiltersToUrlState(filters, debouncedSearch),
      ),
    [filters, debouncedSearch],
  );

  // Hydrate filters when the URL changes (initial load, back/forward).
  useEffect(() => {
    const parsed = parseActivityListQueryFromParams(
      new URLSearchParams(searchParams.toString()),
    );
    if (!parsed.ok) {
      bootstrapped.current = true;
      allowUrlPush.current = true;
      lastPushedQuery.current = searchParams.toString();
      return;
    }

    const current = activityFiltersToUrlState(
      filtersRef.current,
      debouncedSearchRef.current,
    );

    if (!bootstrapped.current) {
      if (!activityUrlStateMatches(current, parsed.data)) {
        applyingFromUrl.current = true;
        onFiltersChange(activityUrlStateToFilters(parsed.data));
        applyingFromUrl.current = false;
      }
      bootstrapped.current = true;
      lastPushedQuery.current = searchParams.toString();
      queueMicrotask(() => {
        allowUrlPush.current = true;
      });
      return;
    }

    if (
      !applyingFromUrl.current &&
      !activityUrlStateMatches(current, parsed.data)
    ) {
      applyingFromUrl.current = true;
      onFiltersChange(activityUrlStateToFilters(parsed.data));
      applyingFromUrl.current = false;
    }

    lastPushedQuery.current = searchParams.toString();
  }, [searchParams, onFiltersChange]);

  // Push filter changes to the URL (stable serialized deps — avoid replace loops).
  // biome-ignore lint/correctness/useExhaustiveDependencies: serializedUrlState triggers when filter-derived query changes
  useEffect(() => {
    if (
      !bootstrapped.current ||
      applyingFromUrl.current ||
      !allowUrlPush.current
    ) {
      return;
    }

    const urlState = activityFiltersToUrlState(
      filtersRef.current,
      debouncedSearchRef.current,
    );
    const parsed = parseActivityListQueryFromParams(
      new URLSearchParams(searchParamsRef.current.toString()),
    );
    if (parsed.ok && activityUrlStateMatches(urlState, parsed.data)) {
      lastPushedQuery.current = serializeActivityListQuery(urlState);
      return;
    }

    const nextQuery = serializeActivityListQuery(urlState);
    if (nextQuery === lastPushedQuery.current) {
      return;
    }

    lastPushedQuery.current = nextQuery;
    const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(href, { scroll: false });
  }, [serializedUrlState, pathname, router]);
}
