import { describe, expect, it } from "vitest";

import {
  activityRowBadges,
  activityRowDescriptionView,
} from "./activity-row-copy";

describe("activityRowDescriptionView", () => {
  it("layers created title and meta", () => {
    expect(
      activityRowDescriptionView("created", "Comprehendo aspicio", {
        version: 1,
        status: "in_progress",
        priority: "low",
      }),
    ).toEqual({
      title: "Comprehendo aspicio",
      meta: "In progress · Low priority",
    });
  });

  it("layers updates with change rows", () => {
    expect(
      activityRowDescriptionView("updated", "My task", {
        fromVersion: 2,
        toVersion: 3,
        changes: [{ field: "status", from: "todo", to: "done" }],
      }),
    ).toMatchObject({
      kicker: "Prepared changes for version 3.",
      title: "My task",
    });
  });
});

describe("activityRowBadges", () => {
  it("shows version and field badges for an update", () => {
    expect(
      activityRowBadges("updated", { fromVersion: 2, toVersion: 3 }, [
        {
          field: "status",
          fieldLabel: "Status",
          from: "To do",
          to: "Done",
        },
      ]),
    ).toEqual(["v2 → v3", "Status changed"]);
  });
});
