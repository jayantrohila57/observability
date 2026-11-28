import { describe, expect, it } from "vitest";

import { groupActivityEventsByMonth } from "./group-activity-by-month";

describe("groupActivityEventsByMonth", () => {
  it("groups by UTC month and sorts newest first", () => {
    const groups = groupActivityEventsByMonth([
      {
        id: "a",
        kind: "created",
        todoId: "1",
        todoTitle: "Older",
        todoVersion: null,
        detail: null,
        occurredAt: new Date("2025-10-15T12:00:00.000Z"),
      },
      {
        id: "b",
        kind: "updated",
        todoId: "2",
        todoTitle: "Newer",
        todoVersion: null,
        detail: null,
        occurredAt: new Date("2025-11-20T12:00:00.000Z"),
      },
    ]);

    const keys = groups.map((g) => g.monthKey);
    expect(keys.indexOf("2025-11")).toBeLessThan(keys.indexOf("2025-10"));
    expect(groups[0]?.items).toHaveLength(1);
    expect(groups[0]?.items[0]?.id).toBe("b");
  });
});
