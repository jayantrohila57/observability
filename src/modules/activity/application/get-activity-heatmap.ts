import { gte } from "drizzle-orm";

import { getDb } from "@/db";
import { todoActivityEvents } from "@/db/schema";
import type { ActivityHeatmapDatum } from "../domain/activity.types";

const DEFAULT_WEEKS = 52;
const DAY_MS = 86_400_000;

function isoUtcDateFromOccurredAt(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function getActivityHeatmap(
  weeks: number = DEFAULT_WEEKS,
): Promise<ActivityHeatmapDatum[]> {
  const db = getDb();
  const safeWeeks = Math.min(Math.max(Math.floor(weeks), 12), 52);
  const startAt = new Date(Date.now() - safeWeeks * 7 * DAY_MS);

  const rows = await db
    .select({ occurredAt: todoActivityEvents.occurredAt })
    .from(todoActivityEvents)
    .where(gte(todoActivityEvents.occurredAt, startAt));

  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = isoUtcDateFromOccurredAt(row.occurredAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
