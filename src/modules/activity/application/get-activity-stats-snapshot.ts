import { TODO_STATS_TREND_DAYS } from "@/modules/todo/domain/todo.constants.stats";

import type { ActivityStatsQueryInput } from "../activity.schema";
import type {
  ActivityStats,
  ActivityStatsTrends,
} from "../domain/activity.types";
import { getActivityStats } from "./get-activity-stats";
import { getActivityStatsTrends } from "./get-activity-stats-trends";

export async function getActivityStatsSnapshot(
  input: ActivityStatsQueryInput,
): Promise<{
  counts: ActivityStats;
  trends: ActivityStatsTrends;
}> {
  const [counts, trends] = await Promise.all([
    getActivityStats(input),
    getActivityStatsTrends(input).catch(() => {
      const empty = Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0);
      return {
        total: [...empty],
        created: [...empty],
        updated: [...empty],
        archived: [...empty],
        restored: [...empty],
        deleted: [...empty],
      } satisfies ActivityStatsTrends;
    }),
  ]);

  return { counts, trends };
}
