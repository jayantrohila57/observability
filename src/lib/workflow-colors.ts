import type { TodoActivityKind } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";

/** Raw CSS color tokens (sparklines, inline styles). */
export const actionColors = {
  created: "var(--color-emerald-500)",
  updated: "var(--color-blue-500)",
  archived: "var(--color-zinc-500)",
  restored: "var(--color-violet-500)",
  deleted: "var(--color-red-500)",
} as const;

export const statusColors = {
  backlog: "var(--color-slate-500)",
  todo: "var(--color-zinc-400)",
  in_progress: "var(--color-blue-500)",
  on_hold: "var(--color-yellow-500)",
  blocked: "var(--color-red-500)",
  done: "var(--color-emerald-500)",
  cancelled: "var(--color-zinc-500)",
} as const;

export const priorityColors = {
  none: "var(--color-zinc-500)",
  low: "var(--color-slate-400)",
  medium: "var(--color-yellow-500)",
  high: "var(--color-orange-500)",
  urgent: "var(--color-red-500)",
} as const;

/**
 * Tailwind text utilities — each value must be a string literal so the compiler
 * scans and generates the arbitrary color class.
 */
export const ACTION_TEXT_CLASS: Record<TodoActivityKind, string> = {
  created: "text-[var(--color-emerald-500)]",
  updated: "text-[var(--color-blue-500)]",
  archived: "text-[var(--color-zinc-500)]",
  restored: "text-[var(--color-violet-500)]",
  deleted: "text-[var(--color-red-500)]",
};

export const STATUS_TEXT_CLASS: Record<TodoStatus, string> = {
  backlog: "text-[var(--color-slate-500)]",
  todo: "text-[var(--color-zinc-400)]",
  in_progress: "text-[var(--color-blue-500)]",
  on_hold: "text-[var(--color-yellow-500)]",
  blocked: "text-[var(--color-red-500)]",
  done: "text-[var(--color-emerald-500)]",
  cancelled: "text-[var(--color-zinc-500)]",
};

export const PRIORITY_TEXT_CLASS: Record<TodoPriority, string> = {
  none: "text-[var(--color-zinc-500)]",
  low: "text-[var(--color-slate-400)]",
  medium: "text-[var(--color-yellow-500)]",
  high: "text-[var(--color-orange-500)]",
  urgent: "text-[var(--color-red-500)]",
};

/** Tailwind background utilities — literals for JIT (distribution bars, workflow icons). */
export const ACTION_BG_CLASS: Record<TodoActivityKind, string> = {
  created: "bg-[var(--color-emerald-500)]",
  updated: "bg-[var(--color-blue-500)]",
  archived: "bg-[var(--color-zinc-500)]",
  restored: "bg-[var(--color-violet-500)]",
  deleted: "bg-[var(--color-red-500)]",
};

export const STATUS_BG_CLASS: Record<TodoStatus, string> = {
  backlog: "bg-[var(--color-slate-500)]",
  todo: "bg-[var(--color-zinc-400)]",
  in_progress: "bg-[var(--color-blue-500)]",
  on_hold: "bg-[var(--color-yellow-500)]",
  blocked: "bg-[var(--color-red-500)]",
  done: "bg-[var(--color-emerald-500)]",
  cancelled: "bg-[var(--color-zinc-500)]",
};

export const PRIORITY_BG_CLASS: Record<TodoPriority, string> = {
  none: "bg-[var(--color-zinc-500)]",
  low: "bg-[var(--color-slate-400)]",
  medium: "bg-[var(--color-yellow-500)]",
  high: "bg-[var(--color-orange-500)]",
  urgent: "bg-[var(--color-red-500)]",
};

/** @deprecated Prefer STATUS_BG_CLASS — kept for existing imports. */
export const STATUS_WORKFLOW_BAR_CLASS = STATUS_BG_CLASS;

/** @deprecated Prefer PRIORITY_BG_CLASS — kept for existing imports. */
export const PRIORITY_WORKFLOW_BAR_CLASS = PRIORITY_BG_CLASS;
