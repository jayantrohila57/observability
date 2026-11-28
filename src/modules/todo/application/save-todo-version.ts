import { getDb } from "@/db";
import type { Todo } from "@/db/schema";
import { todoVersions } from "@/db/schema";

type TodoVersionSnapshot = Pick<
  Todo,
  "id" | "title" | "description" | "status" | "priority" | "dueDate" | "version"
>;

export async function saveTodoVersion(
  todo: TodoVersionSnapshot,
): Promise<void> {
  const db = getDb();
  await db
    .insert(todoVersions)
    .values({
      todoId: todo.id,
      version: todo.version,
      title: todo.title,
      description: todo.description,
      status: todo.status,
      priority: todo.priority,
      dueDate: todo.dueDate,
    })
    .onConflictDoNothing();
}
