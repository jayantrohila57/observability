import { getLogger } from "@orpc/pino";

import { publicProcedure } from "@/orpc/procedures";

import {
  activityStatsQuerySchema,
  listActivityQuerySchema,
} from "./activity.schema";
import { getActivityStatsSnapshot } from "./application/get-activity-stats-snapshot";
import { listTodoActivity } from "./application/list-todo-activity";

export const activityRouter = {
  list: publicProcedure
    .input(listActivityQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const startedAt = performance.now();
      const result = await listTodoActivity(input);

      log?.debug(
        {
          event: "activity.list",
          page: input.page,
          limit: input.limit,
          returnedCount: result.items.length,
          total: result.total,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Activity feed queried",
      );

      return result;
    }),

  stats: publicProcedure
    .input(activityStatsQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const startedAt = performance.now();
      const snapshot = await getActivityStatsSnapshot(input);

      log?.debug(
        {
          event: "activity.stats",
          total: snapshot.counts.total,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Activity stats queried",
      );

      return snapshot;
    }),
};
