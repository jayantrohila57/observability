import { randomUUID } from "node:crypto";

import { PinoHandlerPlugin } from "@orpc/pino";
import { RPCHandler } from "@orpc/server/fetch";
import { connection } from "next/server";

import { logger } from "@/lib/logger";
import { appRouter } from "@/orpc/router";

const handler = new RPCHandler(appRouter, {
  plugins: [
    new PinoHandlerPlugin({
      logger,

      generateRequestId: () => randomUUID(),

      logLifecycle: true,
      logAbort: true,
    }),
  ],
});

async function handleRequest(request: Request): Promise<Response> {
  await connection();

  try {
    const { response } = await handler.handle(request, {
      prefix: "/api/rpc",
      context: {},
    });

    if (!response) {
      return new Response("Not found", {
        status: 404,
      });
    }

    return response;
  } catch (error) {
    const requestId = randomUUID();

    logger.error(
      {
        err: error,
        requestId,
        method: request.method,
        route: new URL(request.url).pathname,
        statusCode: 500,
      },
      "Unhandled RPC transport error",
    );

    return Response.json(
      {
        error: "Internal server error",
        requestId,
      },
      {
        status: 500,
        headers: {
          "x-request-id": requestId,
        },
      },
    );
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
