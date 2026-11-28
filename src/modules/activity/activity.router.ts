import { getLogger } from "@orpc/pino";

import { publicProcedure } from "@/orpc/procedures";

import {
  activityHeatmapBoardQuerySchema,
  activityHeatmapQuerySchema,
  activityStatsQuerySchema,
  listActivityQuerySchema,
} from "./activity.schema";
import { getActivityHeatmap } from "./application/get-activity-heatmap";
import { getActivityHeatmapBoard } from "./application/get-activity-heatmap-board";
import { getActivityStatsSnapshot } from "./application/get-activity-stats-snapshot";
import { getStatusTransitions } from "./application/get-status-transitions";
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

  heatmap: publicProcedure
    .input(activityHeatmapQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const startedAt = performance.now();
      const data = await getActivityHeatmap(input.weeks);

      log?.debug(
        {
          event: "activity.heatmap",
          weeks: input.weeks,
          dayCount: data.length,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Activity heatmap queried",
      );

      return data;
    }),

  heatmapBoard: publicProcedure
    .input(activityHeatmapBoardQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const startedAt = performance.now();
      const data = await getActivityHeatmapBoard(input.tab, input.weeks);

      log?.debug(
        {
          event: "activity.heatmapBoard",
          tab: input.tab,
          weeks: input.weeks,
          kpiTotal: data.kpiTotal,
          dayCount: data.days.length,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Activity heatmap board queried",
      );

      return data;
    }),

  statusTransitions: publicProcedure.handler(async ({ context }) => {
    const log = getLogger(context);
    const startedAt = performance.now();
    const data = await getStatusTransitions();

    log?.debug(
      {
        event: "activity.statusTransitions",
        toInProgressLinks: data.toInProgress.links.length,
        fromInProgressLinks: data.fromInProgress.links.length,
        durationMs: Math.round(performance.now() - startedAt),
      },
      "Status transitions queried",
    );

    return data;
  }),
};
