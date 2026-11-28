import { count, desc } from "drizzle-orm";

import { getDb } from "@/db";
import { todoActivityEvents } from "@/db/schema";

import type { ListActivityInput } from "../activity.schema";
import { activityWhereClause } from "./build-activity-where";

export type TodoActivityListPage = {
  items: (typeof todoActivityEvents.$inferSelect)[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export async function listTodoActivity(
  input: ListActivityInput,
): Promise<TodoActivityListPage> {
  const db = getDb();
  const offset = (input.page - 1) * input.limit;

  const whereClause = activityWhereClause(input);

  const [items, [totals]] = await Promise.all([
    db
      .select()
      .from(todoActivityEvents)
      .where(whereClause)
      .orderBy(desc(todoActivityEvents.occurredAt), desc(todoActivityEvents.id))
      .limit(input.limit)
      .offset(offset),
    db.select({ total: count() }).from(todoActivityEvents).where(whereClause),
  ]);

  const total = Number(totals?.total ?? 0);

  return {
    items,
    total,
    page: input.page,
    limit: input.limit,
    totalPages: Math.max(1, Math.ceil(total / input.limit)),
  };
}
