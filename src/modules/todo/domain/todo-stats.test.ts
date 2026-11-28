import { describe, expect, it } from "vitest";

import { summarizeSparklineTrend, todoStatSharePercent } from "./todo-stats";

describe("todoStatSharePercent", () => {
  it("returns null when total is zero", () => {
    expect(todoStatSharePercent(0, 0)).toBeNull();
    expect(todoStatSharePercent(5, 0)).toBeNull();
  });

  it("rounds to nearest whole percent", () => {
    expect(todoStatSharePercent(1, 3)).toBe(33);
    expect(todoStatSharePercent(2, 4)).toBe(50);
  });
});

describe("summarizeSparklineTrend", () => {
  it("detects rising when recent half is higher", () => {
    const summary = summarizeSparklineTrend([1, 1, 1, 1, 5, 5, 5, 5]);
    expect(summary.direction).toBe("rising");
    expect(summary.directionLabel).toBe("Rising");
  });

  it("uses easing when inverted and falling", () => {
    const summary = summarizeSparklineTrend([5, 5, 5, 5, 1, 1, 1, 1], {
      invertDirectionLabels: true,
    });
    expect(summary.direction).toBe("falling");
    expect(summary.directionLabel).toBe("Easing");
  });
});
