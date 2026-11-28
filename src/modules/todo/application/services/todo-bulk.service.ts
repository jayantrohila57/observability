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

export async function bulkArchiveTodos(
  repository: TodoRepository,
  ids: readonly string[],
): Promise<BulkOperationResult> {
  const results = await Promise.allSettled(
    ids.map((id) => repository.archive(id)),
  );

  const failedIds = ids.filter(
    (_, index) => results[index]?.status === "rejected",
  );

  return { failedIds: [...failedIds] };
}

export async function bulkRestoreTodos(
  repository: TodoRepository,
  ids: readonly string[],
): Promise<BulkOperationResult> {
  const results = await Promise.allSettled(
    ids.map((id) => repository.restore(id)),
  );

  const failedIds = ids.filter(
    (_, index) => results[index]?.status === "rejected",
  );

  return { failedIds: [...failedIds] };
}

export async function bulkPermanentDeleteTodos(
  repository: TodoRepository,
  ids: readonly string[],
): Promise<BulkOperationResult> {
  const results = await Promise.allSettled(
    ids.map((id) => repository.permanentDelete(id)),
  );

  const failedIds = ids.filter(
    (_, index) => results[index]?.status === "rejected",
  );

  return { failedIds: [...failedIds] };
}
