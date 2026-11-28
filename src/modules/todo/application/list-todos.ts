import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lte,
  or,
  type SQL,
} from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";

import type { TodoListPage } from "../domain/todo.types";
import type { ListTodoInput } from "../todo.schema";
import { todoScopeWhere } from "./todo-list-scope";

const SORT_COLUMNS = {
  archivedAt: todos.archivedAt,
  createdAt: todos.createdAt,
  dueDate: todos.dueDate,
  priority: todos.priority,
  status: todos.status,
  title: todos.title,
} as const;

function buildListOrderBy(input: ListTodoInput) {
  const column = SORT_COLUMNS[input.sortBy];
  const primary = input.sortOrder === "asc" ? asc(column) : desc(column);
  return [primary, desc(todos.id)];
}

function buildListWhere(input: ListTodoInput): SQL | undefined {
  const search = input.search?.trim();

  return and(
    todoScopeWhere(input.scope),
    input.status ? eq(todos.status, input.status) : undefined,
    input.priority ? eq(todos.priority, input.priority) : undefined,
    input.dueFrom && input.dueTo
      ? and(gte(todos.dueDate, input.dueFrom), lte(todos.dueDate, input.dueTo))
      : undefined,
    search
      ? or(
          ilike(todos.title, `%${search}%`),
          ilike(todos.description, `%${search}%`),
        )
      : undefined,
  );
}

export async function listTodos(input: ListTodoInput): Promise<TodoListPage> {
  const db = getDb();
  const where = buildListWhere(input);
  const offset = (input.page - 1) * input.limit;

  const [items, totalRows] = await Promise.all([
    db
      .select()
      .from(todos)
      .where(where)
      .orderBy(...buildListOrderBy(input))
      .limit(input.limit)
      .offset(offset),

    db.select({ total: count() }).from(todos).where(where),
  ]);

  const total = totalRows[0]?.total ?? 0;

  return {
    items,
    total,
    page: input.page,
    limit: input.limit,
    totalPages: Math.max(1, Math.ceil(total / input.limit)),
  };
}
