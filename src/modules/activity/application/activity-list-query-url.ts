import type { TodoActivityKind } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import {
  PRIORITY_WORKFLOW_BAR_CLASS,
  STATUS_WORKFLOW_BAR_CLASS,
} from "@/modules/todo/domain/workflow-distribution-colors";

import type { ActivityDateRange } from "../domain/activity-date-range";
import type {
  ActivityKindFilter,
  ActivityPriorityFilter,
  ActivityStatusFilter,
} from "../domain/activity-filter-items";
import type { ActivityListFilters } from "../presentation/activity-toolbar";

export type ActivityListQueryUrlState = {
  debouncedSearch: string;
  kind: ActivityKindFilter;
  status: ActivityStatusFilter;
  priority: ActivityPriorityFilter;
  dateRange: ActivityDateRange | null;
};

function dateRangesEqual(
  a: ActivityDateRange | null,
  b: ActivityDateRange | null,
): boolean {
  if (a === null && b === null) {
    return true;
  }
  if (a === null || b === null) {
    return false;
  }
  return a.from === b.from && a.to === b.to;
}

export function activityFiltersToUrlState(
  filters: ActivityListFilters,
  debouncedSearch: string,
): ActivityListQueryUrlState {
  return {
    debouncedSearch: debouncedSearch.trim(),
    kind: filters.kind,
    status: filters.status,
    priority: filters.priority,
    dateRange: filters.dateRange,
  };
}

export function activityUrlStateToFilters(
  state: ActivityListQueryUrlState,
): ActivityListFilters {
  const search = state.debouncedSearch;
  return {
    search,
    kind: state.kind,
    status: state.status,
    priority: state.priority,
    dateRange: state.dateRange,
  };
}

export function activityUrlStateMatches(
  a: ActivityListQueryUrlState,
  b: ActivityListQueryUrlState,
): boolean {
  return (
    a.debouncedSearch === b.debouncedSearch &&
    a.kind === b.kind &&
    a.status === b.status &&
    a.priority === b.priority &&
    dateRangesEqual(a.dateRange, b.dateRange)
  );
}

const KIND_VALUES: readonly TodoActivityKind[] = [
  "created",
  "updated",
  "archived",
  "restored",
  "deleted",
];

function isActivityKind(value: string): value is TodoActivityKind {
  return (KIND_VALUES as readonly string[]).includes(value);
}

function isTodoStatus(value: string): value is TodoStatus {
  return value in STATUS_WORKFLOW_BAR_CLASS;
}

function isTodoPriority(value: string): value is TodoPriority {
  return value in PRIORITY_WORKFLOW_BAR_CLASS;
}

/** Builds query string (empty string = no params). */
export function serializeActivityListQuery(
  state: ActivityListQueryUrlState,
): string {
  const params = new URLSearchParams();

  if (state.debouncedSearch) {
    params.set("search", state.debouncedSearch);
  }
  if (state.kind) {
    params.set("kind", state.kind);
  }
  if (state.status) {
    params.set("status", state.status);
  }
  if (state.priority) {
    params.set("priority", state.priority);
  }
  if (state.dateRange) {
    const { from, to } = state.dateRange;
    params.set("occurredFrom", from);
    params.set("occurredTo", to);
    if (from === to) {
      params.set("occurredOn", from);
    }
  }

  return params.toString();
}

export function parseActivityListQueryFromParams(
  params: URLSearchParams,
): { ok: true; data: ActivityListQueryUrlState } | { ok: false } {
  const search = params.get("search")?.trim() ?? "";

  const kindRaw = params.get("kind");
  let kind: ActivityKindFilter = null;
  if (kindRaw && isActivityKind(kindRaw)) {
    kind = kindRaw;
  }

  const statusRaw = params.get("status");
  let status: ActivityStatusFilter = null;
  if (statusRaw && isTodoStatus(statusRaw)) {
    status = statusRaw;
  }

  const priorityRaw = params.get("priority");
  let priority: ActivityPriorityFilter = null;
  if (priorityRaw && isTodoPriority(priorityRaw)) {
    priority = priorityRaw;
  }

  const occurredFrom =
    params.get("occurredFrom")?.trim() ??
    params.get("occurredOn")?.trim() ??
    undefined;
  const occurredTo =
    params.get("occurredTo")?.trim() ??
    params.get("occurredOn")?.trim() ??
    undefined;

  let dateRange: ActivityDateRange | null = null;
  if (occurredFrom && occurredTo) {
    dateRange = { from: occurredFrom, to: occurredTo };
  }

  return {
    ok: true,
    data: {
      debouncedSearch: search,
      kind,
      status,
      priority,
      dateRange,
    },
  };
}
