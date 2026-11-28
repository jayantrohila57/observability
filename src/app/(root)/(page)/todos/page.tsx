import { Suspense } from "react";

import { TodoPage } from "@/modules/todo";

export default function TodosRoutePage() {
  return (
    <Suspense fallback={null}>
      <TodoPage />
    </Suspense>
  );
}
