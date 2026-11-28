import type { ListTodoQuery } from "../todo.schema";
import { listTodoQuerySchema } from "../todo.schema";

function readNumberParam(
  params: URLSearchParams,
  key: string,
): number | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") {
    return undefined;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function readStringParam(
  params: URLSearchParams,
  key: string,
): string | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") {
    return undefined;
  }
  return raw;
}

/** Parse HTTP query params into a validated todo list input (defaults applied). */
export function parseListTodoQuery(
  params: URLSearchParams,
): { ok: true; data: ListTodoQuery } | { ok: false; error: string } {
  const parsed = listTodoQuerySchema.safeParse({
    page: readNumberParam(params, "page"),
    limit: readNumberParam(params, "limit"),
    search: readStringParam(params, "search"),
    status: readStringParam(params, "status"),
    priority: readStringParam(params, "priority"),
    dueFrom:
      readStringParam(params, "dueFrom") ?? readStringParam(params, "dueDate"),
    dueTo:
      readStringParam(params, "dueTo") ?? readStringParam(params, "dueDate"),
    overdue: (() => {
      const raw = params.get("overdue");
      if (raw === "1" || raw === "true") return true;
      return undefined;
    })(),
    priorityBand: readStringParam(params, "priorityBand"),
    sortBy: readStringParam(params, "sortBy"),
    sortOrder: readStringParam(params, "sortOrder"),
  });

  if (!parsed.success) {
    return { ok: false, error: "Invalid list query parameters." };
  }

  return { ok: true, data: parsed.data };
}
