import { describe, expect, it } from "vitest";

import {
  activityChangeLines,
  formatActivityFieldValue,
} from "./activity-changes";
import { buildTodoActivityChanges } from "./build-todo-activity-changes";

describe("formatActivityFieldValue", () => {
  it("formats status and clears empty due dates", () => {
    expect(formatActivityFieldValue("status", "in_progress")).toBe(
      "In progress",
    );
    expect(formatActivityFieldValue("dueDate", null)).toBe("None");
  });
});

describe("activityChangeLines", () => {
  it("parses stored change records", () => {
    const lines = activityChangeLines("updated", {
      changes: [
        { field: "status", from: "todo", to: "done" },
        { field: "priority", from: "low", to: "high" },
      ],
    });
    expect(lines).toEqual([
      {
        field: "status",
        fieldLabel: "Status",
        from: "To do",
        to: "Done",
      },
      {
        field: "priority",
        fieldLabel: "Priority",
        from: "Low",
        to: "High",
      },
    ]);
  });
});

describe("buildTodoActivityChanges", () => {
  it("records from and to for patched fields", () => {
    const before = {
      title: "Old title",
      description: null,
      status: "todo" as const,
      priority: "medium" as const,
      dueDate: null,
    };

    expect(
      buildTodoActivityChanges(before, {
        status: "in_progress",
        priority: "high",
      }),
    ).toEqual([
      { field: "status", from: "todo", to: "in_progress" },
      { field: "priority", from: "medium", to: "high" },
    ]);
  });

  it("skips fields omitted from the patch", () => {
    const before = {
      title: "Same",
      description: "Note",
      status: "todo" as const,
      priority: "low" as const,
      dueDate: "2026-11-01",
    };

    expect(buildTodoActivityChanges(before, { title: "Same" })).toEqual([]);
  });
});
