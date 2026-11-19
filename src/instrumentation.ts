import { registerOTel } from "@vercel/otel";

export async function register() {
  const [{ ORPCInstrumentation }, { PgInstrumentation }] = await Promise.all([
    import("@orpc/opentelemetry"),
    import("@opentelemetry/instrumentation-pg"),
  ]);

  registerOTel({
    serviceName: "todo-app-nextjs",

    instrumentations: [
      "auto",

      new ORPCInstrumentation(),
      new PgInstrumentation({
        enhancedDatabaseReporting: false,
      }),
    ],
  });
}
