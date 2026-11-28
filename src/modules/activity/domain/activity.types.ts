import type { TodoActivityKind } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";

export type ActivityStatKind = TodoActivityKind;

export type ActivityStats = {
  total: number;
  created: number;
  updated: number;
  archived: number;
  restored: number;
  deleted: number;
  byStatus: Record<TodoStatus, number>;
  byPriority: Record<TodoPriority, number>;
};

type ActivityStatsTrendKeys = Exclude<
  keyof ActivityStats,
  "byStatus" | "byPriority"
>;

export type ActivityStatsTrends = {
  [K in ActivityStatsTrendKeys]: number[];
};
