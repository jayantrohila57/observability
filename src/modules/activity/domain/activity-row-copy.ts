import type { TodoActivityKind } from "@/db/schema";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";

import {
  type ActivityChangeLine,
  activityChangeLines,
} from "./activity-changes";
import {
  formatActivityVersionBadge,
  readActivityVersion,
} from "./activity-version";

export const ACTIVITY_ROW_HEADLINE: Record<TodoActivityKind, string> = {
  created: "Todo created",
  updated: "Todo updated",
  archived: "Todo archived",
  restored: "Todo restored",
  deleted: "Todo deleted",
};

export function activityRowBadges(
  kind: TodoActivityKind,
  detail: Record<string, unknown> | null,
  changeLines: ActivityChangeLine[] | null,
): string[] {
  const badges: string[] = [];
  const versionBadge = formatActivityVersionBadge(detail);
  if (versionBadge) {
    badges.push(versionBadge);
  }

  if (changeLines && changeLines.length === 1) {
    badges.push(`${changeLines[0].fieldLabel} changed`);
  }
  if (changeLines && changeLines.length > 1) {
    badges.push(`${changeLines.length} fields changed`);
  }

  if (badges.length === 0 && kind === "restored") {
    badges.push("Back to active");
  }

  if (badges.length === 0 && kind === "deleted") {
    badges.push("Removed");
  }

  return badges;
}

export type ActivityRowDescriptionView = {
  kicker?: string;
  title: string;
  meta?: string;
  changes?: ActivityChangeLine[];
};

function createdMeta(
  detail: Record<string, unknown> | null,
): string | undefined {
  const meta: string[] = [];
  if (detail && typeof detail.status === "string") {
    meta.push(STATUS_LABELS[detail.status as TodoStatus] ?? detail.status);
  }
  if (detail && typeof detail.priority === "string") {
    meta.push(
      `${PRIORITY_LABELS[detail.priority as TodoPriority] ?? detail.priority} priority`,
    );
  }
  return meta.length > 0 ? meta.join(" · ") : undefined;
}

export function activityRowDescriptionView(
  kind: TodoActivityKind,
  todoTitle: string,
  detail: Record<string, unknown> | null,
): ActivityRowDescriptionView {
  const changeLines = activityChangeLines(kind, detail);
  const { fromVersion, toVersion } = readActivityVersion(detail);

  if (kind === "updated" && changeLines && changeLines.length > 0) {
    const kicker =
      fromVersion !== null && toVersion !== null && fromVersion !== toVersion
        ? `Prepared changes for version ${toVersion}.`
        : undefined;
    return {
      kicker,
      title: todoTitle,
      changes: changeLines,
    };
  }

  if (kind === "created") {
    return {
      title: todoTitle,
      meta: createdMeta(detail),
    };
  }

  if (kind === "archived") {
    return { title: todoTitle, meta: "Removed from the active list" };
  }

  if (kind === "restored") {
    return { title: todoTitle, meta: "Returned to the active list" };
  }

  if (kind === "deleted") {
    return { title: todoTitle, meta: "Permanently deleted" };
  }

  if (kind === "updated" && detail && Array.isArray(detail.changedFields)) {
    const fields = detail.changedFields as string[];
    if (fields.length > 0) {
      return { title: todoTitle, meta: fields.join(", ") };
    }
  }

  return { title: todoTitle };
}
