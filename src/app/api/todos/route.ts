import { randomUUID } from "node:crypto";
import { connection } from "next/server";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { logger } from "@/lib/logger";

export async function GET() {
  await connection();

  const requestId = randomUUID();
  const start = performance.now();

  const log = logger.child({
    requestId,
    method: "GET",
    route: "/api/todos",
  });

  try {
    const result = await getDb().select().from(todos);

    log.info(
      {
        statusCode: 200,
        durationMs: Math.round(performance.now() - start),
        count: result.length,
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
