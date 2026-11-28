import { sql } from "drizzle-orm";

import { getDb } from "@/db";
import { TODO_STATS_TREND_DAYS } from "../domain/todo.constants.stats";
import type { TodoStats, TodoStatsTrends } from "../domain/todo.types";
import { formatIsoDueDate } from "../domain/todo-dates";
import { getTodoStats } from "./get-todo-stats";
import { type TodoListScope, todoListScopeSchema } from "./todo-list-scope";

function buildTrendStartDate(): string {
  const start = new Date();
  start.setDate(start.getDate() - (TODO_STATS_TREND_DAYS - 1));
  return formatIsoDueDate(start);
}

const EMPTY_TRENDS: TodoStatsTrends = {
  total: Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0),
  todo: Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0),
  inProgress: Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0),
  done: Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0),
  overdue: Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0),
};

type TrendRow = {
  day: string;
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  overdue: number;
};

function activeTrendsQuery(start: string) {
  return sql`
    WITH days AS (
      SELECT generate_series(
        ${start}::date,
        CURRENT_DATE::date,
        INTERVAL '1 day'
      )::date AS day
    )
    SELECT
      to_char(days.day, 'YYYY-MM-DD') AS day,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND (t.created_at AT TIME ZONE 'UTC')::date = days.day
      ) AS total,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND (t.created_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'todo'
      ) AS todo,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.status = 'in_progress'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS in_progress,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.status = 'done'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS done,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.status <> 'done'
          AND t.due_date IS NOT NULL
          AND t.due_date < days.day
      ) AS overdue
    FROM days
    ORDER BY days.day ASC
  `;
}

function archivedTrendsQuery(start: string) {
  return sql`
    WITH days AS (
      SELECT generate_series(
        ${start}::date,
        CURRENT_DATE::date,
        INTERVAL '1 day'
      )::date AS day
    )
    SELECT
      to_char(days.day, 'YYYY-MM-DD') AS day,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
      ) AS total,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'todo'
      ) AS todo,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'in_progress'
      ) AS in_progress,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'done'
      ) AS done,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.status <> 'done'
          AND t.due_date IS NOT NULL
          AND t.due_date < days.day
      ) AS overdue
    FROM days
    ORDER BY days.day ASC
  `;
}

export async function getTodoStatsTrends(
  scope: TodoListScope = todoListScopeSchema.active,
): Promise<TodoStatsTrends> {
  const db = getDb();
  const start = buildTrendStartDate();

  const query =
    scope === todoListScopeSchema.archived
      ? archivedTrendsQuery(start)
      : activeTrendsQuery(start);

  const result = await db.execute(query);

  const rows = result.rows as TrendRow[];
  if (rows.length === 0) {
    return EMPTY_TRENDS;
  }

  return {
    total: rows.map((row) => Number(row.total)),
    todo: rows.map((row) => Number(row.todo)),
    inProgress: rows.map((row) => Number(row.in_progress)),
    done: rows.map((row) => Number(row.done)),
    overdue: rows.map((row) => Number(row.overdue)),
  };
}

export async function getTodoStatsSnapshot(
  scope: TodoListScope = todoListScopeSchema.active,
): Promise<{
  counts: TodoStats;
  trends: TodoStatsTrends;
}> {
  const counts = await getTodoStats(scope);
  try {
    const trends = await getTodoStatsTrends(scope);
    return { counts, trends };
  } catch {
    return { counts, trends: EMPTY_TRENDS };
  }
}
