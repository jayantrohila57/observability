import { and, gte, lte } from "drizzle-orm";

import { getDb } from "@/db";
import { todoActivityEvents } from "@/db/schema";
import { TODO_STATS_TREND_DAYS } from "@/modules/todo/domain/todo.constants.stats";
import { formatIsoDueDate } from "@/modules/todo/domain/todo-dates";

import type { ActivityStatsQueryInput } from "../activity.schema";
import type { ActivityStatsTrends } from "../domain/activity.types";
import { buildActivityWhereConditions } from "./build-activity-where";

function buildTrendStartDate(): string {
  const start = new Date();
  start.setDate(start.getDate() - (TODO_STATS_TREND_DAYS - 1));
  return formatIsoDueDate(start);
}

function endOfTrendDay(reference: Date): Date {
  const end = new Date(reference);
  end.setHours(23, 59, 59, 999);
  return end;
}

function emptyTrends(): ActivityStatsTrends {
  const empty = Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0);
  return {
    total: [...empty],
    created: [...empty],
    updated: [...empty],
    archived: [...empty],
    restored: [...empty],
    deleted: [...empty],
  };
}

function dayIndexFromIso(isoDate: string, startIso: string): number | null {
  const startMs = Date.parse(`${startIso}T00:00:00.000Z`);
  const dayMs = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(dayMs)) {
    return null;
  }
  const index = Math.round((dayMs - startMs) / 86_400_000);
  if (index < 0 || index >= TODO_STATS_TREND_DAYS) {
    return null;
  }
  return index;
}

function isoUtcDateFromOccurredAt(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function getActivityStatsTrends(
  input: ActivityStatsQueryInput,
): Promise<ActivityStatsTrends> {
  const db = getDb();
  const startIso = buildTrendStartDate();
  const startAt = new Date(`${startIso}T00:00:00.000Z`);
  const endAt = endOfTrendDay(new Date());

  const filters = buildActivityWhereConditions(input, {
    omitDateRange: true,
  });
  filters.push(
    gte(todoActivityEvents.occurredAt, startAt),
    lte(todoActivityEvents.occurredAt, endAt),
  );

  const whereClause = filters.length === 1 ? filters[0] : and(...filters);

  const rows = await db
    .select({
      kind: todoActivityEvents.kind,
      occurredAt: todoActivityEvents.occurredAt,
    })
    .from(todoActivityEvents)
    .where(whereClause);

  const trends = emptyTrends();
  if (rows.length === 0) {
    return trends;
  }

  for (const row of rows) {
    const dayIso = isoUtcDateFromOccurredAt(row.occurredAt);
    const index = dayIndexFromIso(dayIso, startIso);
    if (index === null) {
      continue;
    }
    trends.total[index] += 1;
    const kind = row.kind;
    if (
      kind === "created" ||
      kind === "updated" ||
      kind === "archived" ||
      kind === "restored" ||
      kind === "deleted"
    ) {
      trends[kind][index] += 1;
    }
  }

  return trends;
}
