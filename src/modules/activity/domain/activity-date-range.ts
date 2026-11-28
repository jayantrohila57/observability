import { addDays, endOfMonth, startOfMonth, startOfToday } from "date-fns";

import {
  dateRangeFromIso,
  displayDueDateRange,
  isoRangeFromDateRange,
  type TodoDueDateRange,
} from "@/modules/todo/domain/todo-due-date-range";

export type ActivityDateRange = TodoDueDateRange;

export {
  dateRangeFromIso,
  displayDueDateRange as displayActivityDateRange,
  isoRangeFromDateRange,
};

export function buildActivityDateRangePresets() {
  const today = startOfToday();
  return [
    {
      label: "Last 7 days",
      range: () => ({ from: addDays(today, -6), to: today }),
    },
    {
      label: "Last 30 days",
      range: () => ({ from: addDays(today, -29), to: today }),
    },
    {
      label: "This month",
      range: () => ({ from: startOfMonth(today), to: endOfMonth(today) }),
    },
  ] as const;
}

export function activityRangeBounds(range: ActivityDateRange): {
  from: Date;
  to: Date;
} {
  const from = dateRangeFromIso(range).from;
  const to = dateRangeFromIso(range).to;
  if (!from || !to) {
    throw new Error("Invalid activity date range");
  }
  const fromStart = new Date(from);
  fromStart.setHours(0, 0, 0, 0);
  const toEnd = new Date(to);
  toEnd.setHours(23, 59, 59, 999);
  return { from: fromStart, to: toEnd };
}
