import { ORPCInstrumentation } from "@orpc/opentelemetry";
import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel({
    serviceName: "todo-app-nextjs",

    instrumentations: ["auto", new ORPCInstrumentation()],
  });
}
