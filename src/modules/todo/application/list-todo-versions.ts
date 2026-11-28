import { desc, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { todoVersions } from "@/db/schema";

export async function listTodoVersions(todoId: string) {
  const db = getDb();
  return db
    .select()
    .from(todoVersions)
    .where(eq(todoVersions.todoId, todoId))
    .orderBy(desc(todoVersions.version));
}
