import { Suspense } from "react";

import { TodoPage } from "@/modules/todo";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <TodoPage />
    </Suspense>
  );
}
