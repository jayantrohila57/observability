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
  const scopeFilter = todoScopeWhere(scope);

  const [row] = await db
    .select({
      total: count(),
      todo: sql<number>`count(*) filter (where ${todos.status} = 'todo')::int`,
      inProgress: sql<number>`count(*) filter (where ${todos.status} = 'in_progress')::int`,
      done: sql<number>`count(*) filter (where ${todos.status} = 'done')::int`,
      overdue: sql<number>`count(*) filter (where ${todos.status} <> 'done' and ${todos.dueDate} is not null and ${todos.dueDate} < ${today})::int`,
    })
    .from(todos)
    .where(scopeFilter);

  return {
    total: row?.total ?? 0,
    todo: row?.todo ?? 0,
    inProgress: row?.inProgress ?? 0,
    done: row?.done ?? 0,
    overdue: row?.overdue ?? 0,
  };
}
