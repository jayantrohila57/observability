"use client";

import { cn } from "@/lib/utils";
import { PRIORITY_BG_CLASS, STATUS_BG_CLASS } from "@/lib/workflow-colors";

import type { TodoPriority, TodoStatus } from "../../domain/todo.types";

const STATUS_SEGMENT_KEYS = [
  "workflow-status-seg-1",
  "workflow-status-seg-2",
  "workflow-status-seg-3",
  "workflow-status-seg-4",
] as const;

type StatusSegmentStyle = {
  filledSegments: number;
  fillClass: string;
  variant: "default" | "cancelled";
};

const STATUS_SEGMENT_STYLES: Record<TodoStatus, StatusSegmentStyle> = {
  backlog: {
    filledSegments: 0,
    fillClass: STATUS_BG_CLASS.backlog,
    variant: "default",
  },
  todo: {
    filledSegments: 1,
    fillClass: STATUS_BG_CLASS.todo,
    variant: "default",
  },
  in_progress: {
    filledSegments: 2,
    fillClass: STATUS_BG_CLASS.in_progress,
    variant: "default",
  },
  on_hold: {
    filledSegments: 2,
    fillClass: STATUS_BG_CLASS.on_hold,
    variant: "default",
  },
  blocked: {
    filledSegments: 2,
    fillClass: STATUS_BG_CLASS.blocked,
    variant: "default",
  },
  done: {
    filledSegments: 4,
    fillClass: STATUS_BG_CLASS.done,
    variant: "default",
  },
  cancelled: {
    filledSegments: 4,
    fillClass: STATUS_BG_CLASS.cancelled,
    variant: "cancelled",
  },
};

const PRIORITY_BAR_LEVELS: Record<
  TodoPriority,
  { activeBars: number; activeClass: string }
> = {
  none: { activeBars: 0, activeClass: PRIORITY_BG_CLASS.none },
  low: { activeBars: 1, activeClass: PRIORITY_BG_CLASS.low },
  medium: { activeBars: 2, activeClass: PRIORITY_BG_CLASS.medium },
  high: { activeBars: 3, activeClass: PRIORITY_BG_CLASS.high },
  urgent: { activeBars: 4, activeClass: PRIORITY_BG_CLASS.urgent },
};

const PRIORITY_BAR_HEIGHTS = [6, 9, 12, 15] as const;

type WorkflowIconSize = "xs" | "sm" | "md";

const STATUS_SEGMENT_SIZE: Record<
  WorkflowIconSize,
  { segment: string; gap: string }
> = {
  xs: { segment: "h-1 w-2.5 rounded-[2px]", gap: "gap-0.5" },
  sm: { segment: "h-1.5 w-3 rounded-[3px]", gap: "gap-0.5" },
  md: { segment: "h-2 w-3.5 rounded-[3px]", gap: "gap-1" },
};

const PRIORITY_BAR_WIDTH: Record<WorkflowIconSize, string> = {
  xs: "w-[3px]",
  sm: "w-[3.5px]",
  md: "w-1",
};

type TodoStatusSegmentIconProps = {
  status: TodoStatus;
  size?: WorkflowIconSize;
  className?: string;
};

export function TodoStatusSegmentIcon({
  status,
  size = "sm",
  className,
}: TodoStatusSegmentIconProps) {
  const style = STATUS_SEGMENT_STYLES[status] ?? STATUS_SEGMENT_STYLES.todo;
  const sizeClass = STATUS_SEGMENT_SIZE[size];

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center",
        sizeClass.gap,
        className,
      )}
    >
      {STATUS_SEGMENT_KEYS.map((segmentKey, index) => {
        const isFilled = index < style.filledSegments;
        const isCancelled = style.variant === "cancelled";

        return (
          <span
            className={cn(
              sizeClass.segment,
              "shrink-0",
              isFilled
                ? isCancelled
                  ? "bg-muted-foreground/30 bg-[repeating-linear-gradient(-45deg,transparent,transparent_2px,rgb(0_0_0/12)_2px,rgb(0_0_0/12)_4px)] dark:bg-[repeating-linear-gradient(-45deg,transparent,transparent_2px,rgb(255_255_255/10)_2px,rgb(255_255_255/10)_4px)]"
                  : style.fillClass
                : "bg-foreground/12 dark:bg-foreground/10",
            )}
            key={segmentKey}
          />
        );
      })}
    </span>
  );
}

type TodoPriorityBarsIconProps = {
  priority: TodoPriority;
  size?: WorkflowIconSize;
  className?: string;
};

export function TodoPriorityBarsIcon({
  priority,
  size = "sm",
  className,
}: TodoPriorityBarsIconProps) {
  const level = PRIORITY_BAR_LEVELS[priority] ?? PRIORITY_BAR_LEVELS.none;
  const barWidth = PRIORITY_BAR_WIDTH[size];

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-end gap-[2px]",
        size === "md" && "gap-0.5",
        className,
      )}
    >
      {PRIORITY_BAR_HEIGHTS.map((height, index) => {
        const isActive = index < level.activeBars;
        return (
          <span
            className={cn(
              barWidth,
              "shrink-0 rounded-[2px]",
              isActive
                ? level.activeClass
                : "bg-foreground/12 dark:bg-foreground/10",
            )}
            key={`priority-bar-height-${height}`}
            style={{ height }}
          />
        );
      })}
    </span>
  );
}

/** @deprecated Use segment icon — kept as alias for existing imports. */
export function TodoStatusIcon({
  status,
  className,
  size = "sm",
}: {
  status: TodoStatus;
  className?: string;
  size?: WorkflowIconSize;
}) {
  return (
    <TodoStatusSegmentIcon className={className} size={size} status={status} />
  );
}

/** @deprecated Use bars icon — kept as alias for existing imports. */
export function TodoPriorityIcon({
  priority,
  className,
  size = "sm",
}: {
  priority: TodoPriority;
  className?: string;
  size?: WorkflowIconSize;
}) {
  return (
    <TodoPriorityBarsIcon
      className={className}
      priority={priority}
      size={size}
    />
  );
}
