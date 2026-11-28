"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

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

  const urlState = activityFiltersToUrlState(filters, debouncedSearch);

  useEffect(() => {
    const parsed = parseActivityListQueryFromParams(
      new URLSearchParams(searchParams.toString()),
    );
    if (!parsed.ok) {
      bootstrapped.current = true;
      return;
    }

    const current = activityFiltersToUrlState(filters, debouncedSearch);

    if (!bootstrapped.current) {
      if (!activityUrlStateMatches(current, parsed.data)) {
        applyingFromUrl.current = true;
        onFiltersChange(activityUrlStateToFilters(parsed.data));
        applyingFromUrl.current = false;
      }
      bootstrapped.current = true;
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
  }, [searchParams, filters, debouncedSearch, onFiltersChange]);

  useEffect(() => {
    if (!bootstrapped.current || applyingFromUrl.current) {
      return;
    }

    const nextQuery = serializeActivityListQuery(urlState);
    const currentQuery = searchParams.toString();

    if (nextQuery === currentQuery) {
      return;
    }

    const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(href, { scroll: false });
  }, [urlState, pathname, router, searchParams]);
}
