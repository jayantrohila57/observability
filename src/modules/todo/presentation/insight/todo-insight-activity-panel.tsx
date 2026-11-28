import type { TodoActivityEvent } from "@/db/schema";

import { TodoInsightActivityTimeline } from "./todo-insight-activity-timeline";
import { TodoInsightTabEmptyState } from "./todo-insight-states";

type TodoInsightActivityPanelProps = {
  events: TodoActivityEvent[];
};

export function TodoInsightActivityPanel({
  events,
}: TodoInsightActivityPanelProps) {
  if (events.length === 0) {
    return <TodoInsightTabEmptyState tab="activity" />;
  }

  return <TodoInsightActivityTimeline events={events} />;
}
