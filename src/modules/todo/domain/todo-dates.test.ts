import { describe, expect, it } from "vitest";

import {
  formatIsoDueDate,
  isoDateFromCalendarSelection,
  parseIsoDueDate,
} from "./todo-dates";

describe("isoDateFromCalendarSelection", () => {
  it("matches formatIsoDueDate for local calendar days", () => {
    const picked = new Date(2026, 10, 18, 0, 0, 0, 0);
    expect(isoDateFromCalendarSelection(picked)).toBe("2026-11-18");
  });

  it("round-trips with parseIsoDueDate", () => {
    const iso = isoDateFromCalendarSelection(new Date(2026, 5, 3));
    expect(formatIsoDueDate(parseIsoDueDate(iso))).toBe(iso);
  });
});
