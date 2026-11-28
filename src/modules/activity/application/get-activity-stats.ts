import { count } from "drizzle-orm";

import { getDb } from "@/db";
import { todoActivityEvents } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";
import {
  TODO_PRIORITY_WORKFLOW_ORDER,
  TODO_STATUS_WORKFLOW_ORDER,
} from "@/modules/todo/domain/todo-enums";

import type { ActivityStatsQueryInput } from "../activity.schema";
import type { ActivityStats } from "../domain/activity.types";
import { activityWhereClause } from "./build-activity-where";

function emptyBreakdowns(): Pick<ActivityStats, "byStatus" | "byPriority"> {
  const byStatus = Object.fromEntries(
    TODO_STATUS_WORKFLOW_ORDER.map((status) => [status, 0]),
  ) as Record<TodoStatus, number>;
  const byPriority = Object.fromEntries(
    TODO_PRIORITY_WORKFLOW_ORDER.map((priority) => [priority, 0]),
  ) as Record<TodoPriority, number>;
  return { byStatus, byPriority };
}

const EMPTY_COUNTS: ActivityStats = {
  total: 0,
  created: 0,
  updated: 0,
  archived: 0,
  restored: 0,
  deleted: 0,
  ...emptyBreakdowns(),
};

async function countWithInput(input: ActivityStatsQueryInput): Promise<number> {
  const db = getDb();
  const whereClause = activityWhereClause(input);
  const [row] = await db
    .select({ total: count() })
    .from(todoActivityEvents)
    .where(whereClause);
  return Number(row?.total ?? 0);
}

export async function getActivityStats(
  input: ActivityStatsQueryInput,
): Promise<ActivityStats> {
  const db = getDb();
  const whereClause = activityWhereClause(input);

  const [grouped, [totals], statusEntries, priorityEntries] = await Promise.all(
    [
      db
        .select({
          kind: todoActivityEvents.kind,
          total: count(),
        })
        .from(todoActivityEvents)
        .where(whereClause)
        .groupBy(todoActivityEvents.kind),
      db.select({ total: count() }).from(todoActivityEvents).where(whereClause),
      Promise.all(
        TODO_STATUS_WORKFLOW_ORDER.map(
          async (status) =>
            [status, await countWithInput({ ...input, status })] as const,
        ),
      ),
      Promise.all(
        TODO_PRIORITY_WORKFLOW_ORDER.map(
          async (priority) =>
            [priority, await countWithInput({ ...input, priority })] as const,
        ),
      ),
    ],
  );

  const stats: ActivityStats = { ...EMPTY_COUNTS };
  stats.total = Number(totals?.total ?? 0);
  stats.byStatus = Object.fromEntries(statusEntries) as Record<
    TodoStatus,
    number
  >;
  stats.byPriority = Object.fromEntries(priorityEntries) as Record<
    TodoPriority,
    number
  >;

  for (const row of grouped) {
    const key = row.kind;
    if (
      key === "created" ||
      key === "updated" ||
      key === "archived" ||
      key === "restored" ||
      key === "deleted"
    ) {
      stats[key] = Number(row.total);
    }
  }

  return stats;
}
