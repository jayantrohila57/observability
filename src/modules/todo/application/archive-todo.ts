import { and, eq, isNotNull, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { recordTodoActivity } from "@/modules/activity/application/record-todo-activity";

import { todoNotDeletedWhere } from "./todo-list-scope";

export async function archiveTodoById(id: string) {
  const db = getDb();
  const [archived] = await db
    .update(todos)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(
      and(eq(todos.id, id), isNull(todos.archivedAt), todoNotDeletedWhere()),
    )
    .returning();

  if (archived) {
    await recordTodoActivity({
      kind: "archived",
      todoId: archived.id,
      todoTitle: archived.title,
      todoVersion: archived.version,
      detail: { version: archived.version },
    });
  }

  return archived ?? null;
}

export async function restoreTodoById(id: string) {
  const db = getDb();
  const [restored] = await db
    .update(todos)
    .set({ archivedAt: null, updatedAt: new Date() })
    .where(
      and(eq(todos.id, id), isNotNull(todos.archivedAt), todoNotDeletedWhere()),
    )
    .returning();

  if (restored) {
    await recordTodoActivity({
      kind: "restored",
      todoId: restored.id,
      todoTitle: restored.title,
      todoVersion: restored.version,
      detail: { version: restored.version },
    });
  }

  return restored ?? null;
}

/** Soft-delete archived todos — excluded from all application queries. */
export async function softDeleteArchivedTodoById(id: string) {
  const db = getDb();
  const now = new Date();
  const [deleted] = await db
    .update(todos)
    .set({ deletedAt: now, updatedAt: now })
    .where(
      and(eq(todos.id, id), isNotNull(todos.archivedAt), todoNotDeletedWhere()),
    )
    .returning({
      id: todos.id,
      title: todos.title,
      version: todos.version,
    });

  if (deleted) {
    await recordTodoActivity({
      kind: "deleted",
      todoId: deleted.id,
      todoTitle: deleted.title,
      todoVersion: deleted.version,
      detail: { version: deleted.version },
    });
  }

  return deleted ?? null;
}
