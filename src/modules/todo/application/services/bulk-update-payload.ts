import type { UpdateTodoPayload } from "../ports/todo.repository";

/** Sends only fields explicitly set on the patch (no implicit defaults). */
export function pickDefinedUpdatePayload(
  data: UpdateTodoPayload,
): UpdateTodoPayload {
  const patch: UpdateTodoPayload = {};

  if (data.status !== undefined) {
    patch.status = data.status;
  }
  if (data.priority !== undefined) {
    patch.priority = data.priority;
  }
  if (data.dueDate !== undefined) {
    patch.dueDate = data.dueDate;
  }
  if (data.title !== undefined) {
    patch.title = data.title;
  }
  if (data.description !== undefined) {
    patch.description = data.description;
  }

  return patch;
}
