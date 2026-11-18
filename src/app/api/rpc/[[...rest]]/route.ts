import { PinoHandlerPlugin } from "@orpc/pino";
import { RPCHandler } from "@orpc/server/fetch";
import { connection } from "next/server";

import { logger } from "@/lib/logger";
import { appRouter } from "@/orpc/router";

const handler = new RPCHandler(appRouter, {
  plugins: [
    new PinoHandlerPlugin({
      logger,
      generateRequestId: () => crypto.randomUUID(),
      logLifecycle: true,
      logAbort: true,
    }),
  ],
});

async function handleRequest(request: Request) {
  await connection();

  const { response } = await handler.handle(request, {
    prefix: "/api/rpc",
    context: {},
  });

  return (
    response ??
    new Response("Not found", {
      status: 404,
    })
  );
}

export const GET = handleRequest;
export const POST = handleRequest;
