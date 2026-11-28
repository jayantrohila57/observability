import { Suspense } from "react";

import { ArchivePage } from "@/modules/todo/presentation/archive-page";

export default function ArchiveRoutePage() {
  return (
    <Suspense fallback={null}>
      <ArchivePage />
    </Suspense>
  );
}
