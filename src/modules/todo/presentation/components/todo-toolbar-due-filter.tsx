"use client";

import { useMemo } from "react";
import type { DateRange } from "react-day-picker";

import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/utils";

import {
  buildTodoDueDateRangePresets,
  dateRangeFromIso,
  displayDueDateRange,
  isoRangeFromDateRange,
  type TodoDueDateRange,
} from "../../domain/todo-due-date-range";
import { TODO_TOOLBAR_CONTROL_SURFACE_CLASS } from "../constants/toolbar";

type TodoToolbarDueFilterProps = {
  disabled: boolean;
  dueDateRangeFilter: TodoDueDateRange | null;
  onDueDateRangeChange: (value: TodoDueDateRange | null) => void;
};

export function TodoToolbarDueFilter({
  disabled,
  dueDateRangeFilter,
  onDueDateRangeChange,
}: TodoToolbarDueFilterProps) {
  const presets = useMemo(
    () =>
      buildTodoDueDateRangePresets().map((preset) => ({
        label: preset.label,
        range: preset.range(),
      })),
    [],
  );

  const selectedRange = useMemo((): DateRange | undefined => {
    if (!dueDateRangeFilter) {
      return undefined;
    }
    return dateRangeFromIso(dueDateRangeFilter);
  }, [dueDateRangeFilter]);

  const label = dueDateRangeFilter
    ? displayDueDateRange(dueDateRangeFilter)
    : null;

  return (
    <DateRangePicker
      aria-label={label ? `Due ${label}` : "Due date range filter"}
      buttonSize="sm"
      className={cn(
        TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
        "w-[12.5rem] min-w-[12.5rem] max-w-[12.5rem] justify-start gap-1.5 px-2.5 font-normal",
        dueDateRangeFilter && "text-foreground",
      )}
      disabled={disabled}
      formatValue={(range) => displayDueDateRange(isoRangeFromDateRange(range))}
      onChange={(range) => onDueDateRangeChange(isoRangeFromDateRange(range))}
      placeholder="Any due date"
      presets={presets}
      value={selectedRange}
    />
  );
}
