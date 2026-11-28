import { getDb } from "@/db";
import { type TodoActivityKind, todoActivityEvents } from "@/db/schema";

export type RecordTodoActivityInput = {
  kind: TodoActivityKind;
  todoId: string;
  todoTitle: string;
  todoVersion?: number;
  detail?: Record<string, unknown> | null;
};

export async function recordTodoActivity(
  input: RecordTodoActivityInput,
): Promise<void> {
  const db = getDb();
  await db.insert(todoActivityEvents).values({
    kind: input.kind,
    todoId: input.todoId,
    todoTitle: input.todoTitle,
    todoVersion: input.todoVersion,
    detail: input.detail ?? null,
  });
}
