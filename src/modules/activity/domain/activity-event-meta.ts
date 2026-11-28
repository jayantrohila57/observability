import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  type LucideIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";

import type { TodoActivityKind } from "@/db/schema";
import { ACTION_TEXT_CLASS } from "@/lib/workflow-colors";

import { activityChangeLines } from "./activity-changes";

export type ActivityEventMeta = {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
};

export const ACTIVITY_EVENT_META: Record<TodoActivityKind, ActivityEventMeta> =
  {
    created: {
      label: "Created",
      icon: PlusIcon,
      iconClassName: ACTION_TEXT_CLASS.created,
    },
    updated: {
      label: "Updated",
      icon: PencilIcon,
      iconClassName: ACTION_TEXT_CLASS.updated,
    },
    archived: {
      label: "Archived",
      icon: ArchiveIcon,
      iconClassName: ACTION_TEXT_CLASS.archived,
    },
    restored: {
      label: "Restored",
      icon: ArchiveRestoreIcon,
      iconClassName: ACTION_TEXT_CLASS.restored,
    },
    deleted: {
      label: "Deleted",
      icon: Trash2Icon,
      iconClassName: ACTION_TEXT_CLASS.deleted,
    },
  };

export function formatActivityDetail(
  kind: TodoActivityKind,
  detail: Record<string, unknown> | null,
): string | null {
  if (!detail) {
    return null;
  }

  if (kind === "updated") {
    const lines = activityChangeLines(kind, detail);
    if (lines && lines.length > 0) {
      const summary = lines
        .slice(0, 2)
        .map((line) => `${line.fieldLabel}: ${line.from} → ${line.to}`)
        .join("; ");
      if (lines.length > 2) {
        return `${summary} +${lines.length - 2} more`;
      }
      return summary;
    }

    if (Array.isArray(detail.changedFields)) {
      const fields = detail.changedFields as string[];
      if (fields.length === 0) {
        return null;
      }
      if (fields.length <= 3) {
        return fields.join(", ");
      }
      return `${fields.slice(0, 3).join(", ")} +${fields.length - 3}`;
    }
  }

  if (kind === "created") {
    const parts: string[] = [];
    if (typeof detail.status === "string") {
      parts.push(detail.status.replace("_", " "));
    }
    if (typeof detail.priority === "string") {
      parts.push(`${detail.priority} priority`);
    }
    return parts.length > 0 ? parts.join(" · ") : null;
  }

  return null;
}
