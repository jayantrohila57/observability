import { count, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import type { TodoStats } from "../domain/todo.types";
import { formatIsoDueDate } from "../domain/todo-dates";
import {
  type TodoListScope,
  todoListScopeSchema,
  todoScopeWhere,
} from "./todo-list-scope";

export async function getTodoStats(
  scope: TodoListScope = todoListScopeSchema.active,
): Promise<TodoStats> {
  const db = getDb();
  const today = formatIsoDueDate(new Date());
  const weekEnd = formatIsoDueDate(
    new Date(new Date(today).getTime() + 7 * 24 * 60 * 60 * 1000),
  );
  const openStatus = sql`${todos.status} not in ('done', 'cancelled')`;
  const scopeFilter = todoScopeWhere(scope);

  const [row] = await db
    .select({
      total: count(),
      backlog: sql<number>`count(*) filter (where ${todos.status} = 'backlog')::int`,
      todo: sql<number>`count(*) filter (where ${todos.status} = 'todo')::int`,
      inProgress: sql<number>`count(*) filter (where ${todos.status} = 'in_progress')::int`,
      onHold: sql<number>`count(*) filter (where ${todos.status} = 'on_hold')::int`,
      blocked: sql<number>`count(*) filter (where ${todos.status} = 'blocked')::int`,
      done: sql<number>`count(*) filter (where ${todos.status} = 'done')::int`,
      cancelled: sql<number>`count(*) filter (where ${todos.status} = 'cancelled')::int`,
      overdue: sql<number>`count(*) filter (where ${openStatus} and ${todos.dueDate} is not null and ${todos.dueDate} < ${today})::int`,
      dueToday: sql<number>`count(*) filter (where ${openStatus} and ${todos.dueDate} = ${today})::int`,
      dueNext7Days: sql<number>`count(*) filter (where ${openStatus} and ${todos.dueDate} > ${today} and ${todos.dueDate} <= ${weekEnd})::int`,
      dueLater: sql<number>`count(*) filter (where ${openStatus} and ${todos.dueDate} > ${weekEnd})::int`,
      noDueDate: sql<number>`count(*) filter (where ${openStatus} and ${todos.dueDate} is null)::int`,
      priorityNone: sql<number>`count(*) filter (where ${todos.priority} = 'none')::int`,
      priorityLow: sql<number>`count(*) filter (where ${todos.priority} = 'low')::int`,
      priorityMedium: sql<number>`count(*) filter (where ${todos.priority} = 'medium')::int`,
      priorityHigh: sql<number>`count(*) filter (where ${todos.priority} = 'high')::int`,
      priorityUrgent: sql<number>`count(*) filter (where ${todos.priority} = 'urgent')::int`,
    })
    .from(todos)
    .where(scopeFilter);

  return {
    total: row?.total ?? 0,
    backlog: row?.backlog ?? 0,
    todo: row?.todo ?? 0,
    inProgress: row?.inProgress ?? 0,
    onHold: row?.onHold ?? 0,
    blocked: row?.blocked ?? 0,
    done: row?.done ?? 0,
    cancelled: row?.cancelled ?? 0,
    overdue: row?.overdue ?? 0,
    dueToday: row?.dueToday ?? 0,
    dueNext7Days: row?.dueNext7Days ?? 0,
    dueLater: row?.dueLater ?? 0,
    noDueDate: row?.noDueDate ?? 0,
    priorityNone: row?.priorityNone ?? 0,
    priorityLow: row?.priorityLow ?? 0,
    priorityMedium: row?.priorityMedium ?? 0,
    priorityHigh: row?.priorityHigh ?? 0,
    priorityUrgent: row?.priorityUrgent ?? 0,
  };
}
