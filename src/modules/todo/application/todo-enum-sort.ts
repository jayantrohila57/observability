import { asc, desc, type SQL, sql } from "drizzle-orm";

import { todos } from "@/db/schema";
import type { TodoListSortOrder } from "../domain/todo.types";
import { PRIORITY_SORT_RANK, STATUS_SORT_RANK } from "../domain/todo-enums";

function statusSortExpression(): SQL {
  return sql`CASE ${todos.status}
    WHEN 'backlog' THEN ${STATUS_SORT_RANK.backlog}
    WHEN 'todo' THEN ${STATUS_SORT_RANK.todo}
    WHEN 'in_progress' THEN ${STATUS_SORT_RANK.in_progress}
    WHEN 'on_hold' THEN ${STATUS_SORT_RANK.on_hold}
    WHEN 'blocked' THEN ${STATUS_SORT_RANK.blocked}
    WHEN 'done' THEN ${STATUS_SORT_RANK.done}
    WHEN 'cancelled' THEN ${STATUS_SORT_RANK.cancelled}
    ELSE 0
  END`;
}

function prioritySortExpression(): SQL {
  return sql`CASE ${todos.priority}
    WHEN 'none' THEN ${PRIORITY_SORT_RANK.none}
    WHEN 'low' THEN ${PRIORITY_SORT_RANK.low}
    WHEN 'medium' THEN ${PRIORITY_SORT_RANK.medium}
    WHEN 'high' THEN ${PRIORITY_SORT_RANK.high}
    WHEN 'urgent' THEN ${PRIORITY_SORT_RANK.urgent}
    ELSE 0
  END`;
}

export function todoStatusSortOrder(order: TodoListSortOrder) {
  const expression = statusSortExpression();
  return order === "asc" ? asc(expression) : desc(expression);
}

export function todoPrioritySortOrder(order: TodoListSortOrder) {
  const expression = prioritySortExpression();
  return order === "asc" ? asc(expression) : desc(expression);
}
