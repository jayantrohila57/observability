import { and, eq, isNotNull, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";

export async function archiveTodoById(id: string) {
  const db = getDb();
  const [archived] = await db
    .update(todos)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(todos.id, id), isNull(todos.archivedAt)))
    .returning();

  return archived ?? null;
}

export async function restoreTodoById(id: string) {
  const db = getDb();
  const [restored] = await db
    .update(todos)
    .set({ archivedAt: null, updatedAt: new Date() })
    .where(and(eq(todos.id, id), isNotNull(todos.archivedAt)))
    .returning();

  return restored ?? null;
}

export async function permanentDeleteArchivedTodoById(id: string) {
  const db = getDb();
  const [deleted] = await db
    .delete(todos)
    .where(and(eq(todos.id, id), isNotNull(todos.archivedAt)))
    .returning({ id: todos.id });

  return deleted ?? null;
}
