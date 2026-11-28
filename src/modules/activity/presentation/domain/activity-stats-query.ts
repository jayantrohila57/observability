import type { ActivityStatsQueryInput } from "../../activity.schema";
import type { ActivityListFilters } from "../activity-toolbar";

export function activityStatsQueryFromFilters(
  filters: ActivityListFilters,
  search: string,
): ActivityStatsQueryInput {
  return {
    search: search || undefined,
    kind: filters.kind ?? undefined,
    status: filters.status ?? undefined,
    priority: filters.priority ?? undefined,
    occurredFrom: filters.dateRange?.from,
    occurredTo: filters.dateRange?.to,
  };
}
