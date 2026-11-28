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

const emptySeries = () =>
  Array.from({ length: TODO_STATS_TREND_DAYS }, () => 0);

const priorityTrendEmpty = () => ({
  priorityNone: emptySeries(),
  priorityLow: emptySeries(),
  priorityMedium: emptySeries(),
  priorityHigh: emptySeries(),
  priorityUrgent: emptySeries(),
});

const deadlineTrendEmpty = () => ({
  dueToday: emptySeries(),
  dueNext7Days: emptySeries(),
  dueLater: emptySeries(),
  noDueDate: emptySeries(),
});

const EMPTY_TRENDS: TodoStatsTrends = {
  total: emptySeries(),
  backlog: emptySeries(),
  todo: emptySeries(),
  inProgress: emptySeries(),
  onHold: emptySeries(),
  blocked: emptySeries(),
  done: emptySeries(),
  cancelled: emptySeries(),
  overdue: emptySeries(),
  ...deadlineTrendEmpty(),
  ...priorityTrendEmpty(),
};

type TrendRow = {
  day: string;
  total: number;
  backlog: number;
  todo: number;
  in_progress: number;
  on_hold: number;
  blocked: number;
  done: number;
  cancelled: number;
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
          AND t.deleted_at IS NULL
          AND (t.created_at AT TIME ZONE 'UTC')::date = days.day
      ) AS total,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'backlog'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS backlog,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND (t.created_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'todo'
      ) AS todo,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'in_progress'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS in_progress,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'on_hold'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS on_hold,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'blocked'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS blocked,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'done'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS done,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status = 'cancelled'
          AND (t.updated_at AT TIME ZONE 'UTC')::date = days.day
      ) AS cancelled,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NULL
          AND t.deleted_at IS NULL
          AND t.status NOT IN ('done', 'cancelled')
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
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
      ) AS total,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'backlog'
      ) AS backlog,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'todo'
      ) AS todo,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'in_progress'
      ) AS in_progress,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'on_hold'
      ) AS on_hold,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'blocked'
      ) AS blocked,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'done'
      ) AS done,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND (t.archived_at AT TIME ZONE 'UTC')::date = days.day
          AND t.status = 'cancelled'
      ) AS cancelled,
      (
        SELECT count(*)::int FROM todos t
        WHERE t.archived_at IS NOT NULL
          AND t.deleted_at IS NULL
          AND t.status NOT IN ('done', 'cancelled')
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
    backlog: rows.map((row) => Number(row.backlog)),
    todo: rows.map((row) => Number(row.todo)),
    inProgress: rows.map((row) => Number(row.in_progress)),
    onHold: rows.map((row) => Number(row.on_hold)),
    blocked: rows.map((row) => Number(row.blocked)),
    done: rows.map((row) => Number(row.done)),
    cancelled: rows.map((row) => Number(row.cancelled)),
    overdue: rows.map((row) => Number(row.overdue)),
    ...deadlineTrendEmpty(),
    ...priorityTrendEmpty(),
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
