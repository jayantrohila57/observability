import { describe, expect, it } from "vitest";

import { formatActivityVersionBadge } from "./activity-version";

describe("formatActivityVersionBadge", () => {
  it("formats a version transition", () => {
    expect(formatActivityVersionBadge({ fromVersion: 1, toVersion: 2 })).toBe(
      "v1 → v2",
    );
  });
});
