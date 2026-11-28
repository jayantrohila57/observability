import { and, isNotNull, isNull, type SQL } from "drizzle-orm";

import { todos } from "@/db/schema";

export const todoListScopeSchema = {
  active: "active",
  archived: "archived",
} as const;

export type TodoListScope =
  (typeof todoListScopeSchema)[keyof typeof todoListScopeSchema];

/** Soft-deleted rows are hidden from every list, stat, and API read. */
export function todoNotDeletedWhere(): SQL {
  return isNull(todos.deletedAt);
}

/**
 * Visible rows only: not soft-deleted, and either active or archived.
 */
export function todoScopeWhere(scope: TodoListScope): SQL {
  const lifecycle =
    scope === todoListScopeSchema.archived
      ? isNotNull(todos.archivedAt)
      : isNull(todos.archivedAt);

  return and(todoNotDeletedWhere(), lifecycle) as SQL;
}
