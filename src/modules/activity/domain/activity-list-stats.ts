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
  TODO_PRIORITY_WORKFLOW_ORDER,
  TODO_STATUS_WORKFLOW_ORDER,
} from "@/modules/todo/domain/todo-enums";
import type { ActivityStats } from "./activity.types";
import { ACTIVITY_EVENT_META } from "./activity-event-meta";

const MIN_SEGMENT_WEIGHT = 0.045;

const ACTIVITY_KIND_ORDER = Object.keys(
  ACTIVITY_EVENT_META,
) as TodoActivityKind[];

export type ActivityDistributionSegment = {
  key: string;
  label: string;
  count: number;
  share: number;
  weight: number;
  filterValue: TodoActivityKind | TodoStatus | TodoPriority;
};

function segmentWeight(count: number, total: number): number {
  if (total <= 0) {
    return 1;
  }
  const share = count / total;
  return Math.max(share, count > 0 ? share : MIN_SEGMENT_WEIGHT);
}

export function activityKindDistributionSegments(
  stats: ActivityStats,
): ActivityDistributionSegment[] {
  const total = stats.total;

  return ACTIVITY_KIND_ORDER.map((kind) => {
    const count = stats[kind];
    const share = total > 0 ? count / total : 0;
    return {
      key: kind,
      label: ACTIVITY_EVENT_META[kind].label,
      count,
      share,
      weight: segmentWeight(count, total),
      filterValue: kind,
    };
  });
}

export function activityStatusDistributionSegments(
  stats: ActivityStats,
): ActivityDistributionSegment[] {
  const total = stats.total;

  return TODO_STATUS_WORKFLOW_ORDER.map((status) => {
    const count = stats.byStatus[status];
    const share = total > 0 ? count / total : 0;
    return {
      key: status,
      label: STATUS_LABELS[status],
      count,
      share,
      weight: segmentWeight(count, total),
      filterValue: status,
    };
  });
}

export function activityPriorityDistributionSegments(
  stats: ActivityStats,
): ActivityDistributionSegment[] {
  const total = stats.total;

  return TODO_PRIORITY_WORKFLOW_ORDER.map((priority) => {
    const count = stats.byPriority[priority];
    const share = total > 0 ? count / total : 0;
    return {
      key: priority,
      label: PRIORITY_LABELS[priority],
      count,
      share,
      weight: segmentWeight(count, total),
      filterValue: priority,
    };
  });
}

export function activityHighUrgentCount(stats: ActivityStats): number {
  return stats.byPriority.high + stats.byPriority.urgent;
}
