import { Suspense } from "react";

import { ActivityPage } from "@/modules/activity";

export default function ActivityRoutePage() {
  return (
    <Suspense fallback={null}>
      <ActivityPage />
    </Suspense>
  );
}
