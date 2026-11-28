import { describe, expect, it } from "vitest";
import type { TodoStats } from "./todo.types";
import {
  priorityDistributionSegments,
  statusDistributionSegments,
  todoCompletionPercent,
} from "./todo-list-stats";

const baseStats: TodoStats = {
  total: 10,
  backlog: 1,
  todo: 2,
  inProgress: 2,
  onHold: 1,
  blocked: 1,
  done: 2,
  cancelled: 1,
  overdue: 3,
  dueToday: 1,
  dueNext7Days: 2,
  dueLater: 1,
  noDueDate: 4,
  priorityNone: 0,
  priorityLow: 2,
  priorityMedium: 3,
  priorityHigh: 3,
  priorityUrgent: 2,
};

describe("statusDistributionSegments", () => {
  it("includes filter values for all workflow statuses", () => {
    const segments = statusDistributionSegments(baseStats);
    expect(segments).toHaveLength(7);
    expect(segments.map((s) => s.filterValue)).toEqual([
      "backlog",
      "todo",
      "in_progress",
      "on_hold",
      "blocked",
      "done",
      "cancelled",
    ]);
  });
});

describe("priorityDistributionSegments", () => {
  it("labels segments from priority constants", () => {
    const segments = priorityDistributionSegments(baseStats);
    expect(segments.find((s) => s.filterValue === "urgent")?.count).toBe(2);
  });
});

describe("todoCompletionPercent", () => {
  it("uses done over total", () => {
    expect(todoCompletionPercent(baseStats)).toBe(20);
  });
});
