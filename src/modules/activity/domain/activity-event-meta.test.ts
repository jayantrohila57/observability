import { describe, expect, it } from "vitest";

import { formatActivityDetail } from "./activity-event-meta";

describe("formatActivityDetail", () => {
  it("summarizes from-to change records", () => {
    expect(
      formatActivityDetail("updated", {
        changes: [{ field: "status", from: "todo", to: "done" }],
      }),
    ).toBe("Status: To do → Done");
  });

  it("summarizes changed fields", () => {
    expect(
      formatActivityDetail("updated", { changedFields: ["status", "title"] }),
    ).toBe("status, title");
  });

  it("truncates many changed fields", () => {
    expect(
      formatActivityDetail("updated", {
        changedFields: ["a", "b", "c", "d"],
      }),
    ).toBe("a, b, c +1");
  });
});
