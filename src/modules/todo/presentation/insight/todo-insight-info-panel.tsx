import { Badge } from "@/components/ui/badge";
import type { Todo } from "@/db/schema";
import { formatActivityTimestamp } from "@/modules/activity/domain/activity-timestamp";
import { displayDueDate } from "@/modules/todo/domain/todo.constants";

import {
  TodoPriorityBadge,
  TodoStatusBadge,
} from "../components/todo-table-cells";
import {
  TodoInsightDetailRow,
  TodoInsightDetailSection,
} from "./todo-insight-detail-section";

type TodoInsightInfoPanelProps = {
  todo: Todo;
};

export function TodoInsightInfoPanel({ todo }: TodoInsightInfoPanelProps) {
  const description = todo.description?.trim();

  return (
    <div className="flex flex-col gap-1">
      <TodoInsightDetailSection title="Task">
        <TodoInsightDetailRow label="Title">
          <span className="font-medium text-pretty">{todo.title}</span>
        </TodoInsightDetailRow>
        <TodoInsightDetailRow label="Description">
          {description ? (
            <span className="text-pretty leading-relaxed">{description}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </TodoInsightDetailRow>
        <TodoInsightDetailRow label="Status">
          <TodoStatusBadge status={todo.status} />
        </TodoInsightDetailRow>
        <TodoInsightDetailRow label="Priority">
          <TodoPriorityBadge priority={todo.priority} />
        </TodoInsightDetailRow>
        <TodoInsightDetailRow label="Version">
          <Badge variant="outline">v{todo.version}</Badge>
        </TodoInsightDetailRow>
      </TodoInsightDetailSection>

      <TodoInsightDetailSection title="Schedule">
        <TodoInsightDetailRow label="Due date">
          {todo.dueDate ? (
            displayDueDate(todo.dueDate)
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </TodoInsightDetailRow>
      </TodoInsightDetailSection>

      <TodoInsightDetailSection title="Record">
        <TodoInsightDetailRow label="Created">
          {formatActivityTimestamp(todo.createdAt)}
        </TodoInsightDetailRow>
        <TodoInsightDetailRow label="Updated">
          {formatActivityTimestamp(todo.updatedAt)}
        </TodoInsightDetailRow>
        {todo.archivedAt ? (
          <TodoInsightDetailRow label="Archived">
            {formatActivityTimestamp(todo.archivedAt)}
          </TodoInsightDetailRow>
        ) : null}
        {todo.deletedAt ? (
          <TodoInsightDetailRow label="Deleted">
            {formatActivityTimestamp(todo.deletedAt)}
          </TodoInsightDetailRow>
        ) : null}
        <TodoInsightDetailRow label="Record state">
          <div className="flex flex-wrap gap-1.5">
            {todo.deletedAt ? (
              <Badge size="sm" variant="error">
                Deleted
              </Badge>
            ) : todo.archivedAt ? (
              <Badge size="sm" variant="warning">
                Archived
              </Badge>
            ) : (
              <Badge size="sm" variant="success">
                Active
              </Badge>
            )}
          </div>
        </TodoInsightDetailRow>
      </TodoInsightDetailSection>
    </div>
  );
}
