"use client";

import { TodoRouteError } from "@/modules/todo/presentation/todo-route-error";

// biome-ignore lint/suspicious/noShadowRestrictedNames: Next.js error boundary export name
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <TodoRouteError error={error} reset={reset} />;
}
