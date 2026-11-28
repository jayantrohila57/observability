import type {
  TodoRepository,
  UpdateTodoPayload,
} from "../ports/todo.repository";
import { pickDefinedUpdatePayload } from "./bulk-update-payload";

export type BulkOperationResult = {
  failedIds: string[];
};

export async function bulkUpdateTodos(
  repository: TodoRepository,
  ids: readonly string[],
  data: UpdateTodoPayload,
): Promise<BulkOperationResult> {
  const patch = pickDefinedUpdatePayload(data);
  const results = await Promise.allSettled(
    ids.map((id) => repository.update(id, patch)),
  );

  const failedIds = ids.filter(
    (_, index) => results[index]?.status === "rejected",
  );

  return { failedIds: [...failedIds] };
}

export async function bulkDeleteTodos(
  repository: TodoRepository,
  ids: readonly string[],
): Promise<BulkOperationResult> {
  const results = await Promise.allSettled(
    ids.map((id) => repository.delete(id)),
  );

  const failedIds = ids.filter(
    (_, index) => results[index]?.status === "rejected",
  );

  return { failedIds: [...failedIds] };
}
