import { isNotNull, isNull, type SQL } from "drizzle-orm";

import { todos } from "@/db/schema";

export const todoListScopeSchema = {
  active: "active",
  archived: "archived",
} as const;

export type TodoListScope =
  (typeof todoListScopeSchema)[keyof typeof todoListScopeSchema];

/**
 * Hard filter: active rows only, or archived rows only.
 * Permanently deleted rows are absent from the table.
 */
export function todoScopeWhere(scope: TodoListScope): SQL {
  return scope === todoListScopeSchema.archived
    ? isNotNull(todos.archivedAt)
    : isNull(todos.archivedAt);
}
