import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { logger } from "@/lib/logger";
import { listTodos } from "@/modules/todo/application/list-todos";
import { parseListTodoQuery } from "@/modules/todo/application/parse-list-todo-query";
import { todoListScopeSchema } from "@/modules/todo/application/todo-list-scope";
import { withListScope } from "@/modules/todo/todo.schema";

export async function GET(request: Request) {
  await connection();

  const requestId = randomUUID();
  const start = performance.now();
  const { searchParams } = new URL(request.url);

  const log = logger.child({
    requestId,
    method: "GET",
    route: "/api/todos",
  });

  const query = parseListTodoQuery(searchParams);
  if (!query.ok) {
    log.info({ statusCode: 400 }, "Invalid todo list query");
    return Response.json(
      { error: query.error, requestId },
      { status: 400, headers: { "x-request-id": requestId } },
    );
  }

  try {
    const result = await listTodos(
      withListScope(query.data, todoListScopeSchema.active),
    );

    log.info(
      {
        statusCode: 200,
        durationMs: Math.round(performance.now() - start),
        returnedCount: result.items.length,
        total: result.total,
        page: query.data.page,
        limit: query.data.limit,
        sortBy: query.data.sortBy,
        sortOrder: query.data.sortOrder,
      },
      "Todos fetched successfully",
    );

    return Response.json(result, {
      headers: { "x-request-id": requestId },
    });
  } catch (error) {
    log.error(
      {
        err: error,
        statusCode: 500,
        durationMs: Math.round(performance.now() - start),
      },
      "Failed to fetch todos",
    );

    return Response.json(
      { error: "Internal server error", requestId },
      {
        status: 500,
        headers: { "x-request-id": requestId },
      },
    );
  }
}
