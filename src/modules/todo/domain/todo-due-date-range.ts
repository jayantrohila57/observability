import { addDays, endOfMonth, startOfMonth, startOfToday } from "date-fns";
import type { DateRange } from "react-day-picker";

import {
  displayDueDate,
  isoDateFromCalendarSelection,
  parseIsoDueDate,
} from "./todo-dates";

export type TodoDueDateRange = {
  from: string;
  to: string;
};

export function isoRangeFromDateRange(
  range: DateRange | undefined,
): TodoDueDateRange | null {
  if (!range?.from || !range.to) {
    return null;
  }
  const from = isoDateFromCalendarSelection(range.from);
  const to = isoDateFromCalendarSelection(range.to);
  if (from > to) {
    return { from: to, to: from };
  }
  return { from, to };
}

export function dateRangeFromIso(range: TodoDueDateRange): DateRange {
  return {
    from: parseIsoDueDate(range.from),
    to: parseIsoDueDate(range.to),
  };
}

export function displayDueDateRange(range: TodoDueDateRange | null): string {
  if (!range) {
    return "";
  }
  if (range.from === range.to) {
    return displayDueDate(range.from);
  }
  return `${displayDueDate(range.from)} – ${displayDueDate(range.to)}`;
}

export type TodoDueDateRangePreset = {
  label: string;
  range: () => DateRange;
};

export function buildTodoDueDateRangePresets(
  today: Date = startOfToday(),
): TodoDueDateRangePreset[] {
  return [
    {
      label: "Today",
      range: () => ({ from: today, to: today }),
    },
    {
      label: "Next 7 days",
      range: () => ({ from: today, to: addDays(today, 6) }),
    },
    {
      label: "Next 30 days",
      range: () => ({ from: today, to: addDays(today, 29) }),
    },
    {
      label: "This month",
      range: () => ({
        from: startOfMonth(today),
        to: endOfMonth(today),
      }),
    },
    {
      label: "Next month",
      range: () => {
        const next = addDays(endOfMonth(today), 1);
        return {
          from: startOfMonth(next),
          to: endOfMonth(next),
        };
      },
    },
  ];
}
