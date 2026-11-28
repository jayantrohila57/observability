"use client";

import { FlagIcon, ListFilterIcon, SearchIcon, XIcon } from "lucide-react";
import { useMemo } from "react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
} from "@/components/ui/select";
import type { TodoActivityKind } from "@/db/schema";
import { cn } from "@/lib/utils";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/modules/todo/domain/todo.constants";
import { isTodoPriority, isTodoStatus } from "@/modules/todo/domain/todo-enums";
import {
  TodoPriorityIcon,
  TodoStatusIcon,
} from "@/modules/todo/presentation/components/todo-icons";
import { TodoSelectItemLabel } from "@/modules/todo/presentation/components/todo-select-item-label";
import { ToolbarFilterTriggerContent } from "@/modules/todo/presentation/components/todo-toolbar-filter-trigger";
import {
  TodoPrioritySelectRow,
  TodoStatusSelectRow,
} from "@/modules/todo/presentation/components/todo-workflow-select-rows";
import { TODO_TOOLBAR_CONTROL_SURFACE_CLASS } from "@/modules/todo/presentation/constants/toolbar";

import {
  type ActivityDateRange,
  buildActivityDateRangePresets,
  dateRangeFromIso,
  displayActivityDateRange,
  isoRangeFromDateRange,
} from "../domain/activity-date-range";
import { ACTIVITY_EVENT_META } from "../domain/activity-event-meta";
import {
  ACTIVITY_FILTER_ALL,
  ACTIVITY_KIND_FILTER_ITEMS,
  ACTIVITY_PRIORITY_FILTER_ITEMS,
  ACTIVITY_STATUS_FILTER_ITEMS,
  type ActivityKindFilter,
  type ActivityPriorityFilter,
  type ActivityStatusFilter,
} from "../domain/activity-filter-items";

export type ActivityListFilters = {
  search: string;
  kind: ActivityKindFilter;
  status: ActivityStatusFilter;
  priority: ActivityPriorityFilter;
  dateRange: ActivityDateRange | null;
};

export const EMPTY_ACTIVITY_FILTERS: ActivityListFilters = {
  search: "",
  kind: null,
  status: null,
  priority: null,
  dateRange: null,
};

type ActivityToolbarProps = {
  filters: ActivityListFilters;
  disabled?: boolean;
  onSearchChange: (value: string) => void;
  onKindChange: (value: ActivityKindFilter) => void;
  onStatusChange: (value: ActivityStatusFilter) => void;
  onPriorityChange: (value: ActivityPriorityFilter) => void;
  onDateRangeChange: (value: ActivityDateRange | null) => void;
  onClearAll: () => void;
};

function isActivityKind(value: string): value is TodoActivityKind {
  return value in ACTIVITY_EVENT_META;
}

export function ActivityToolbar({
  filters,
  disabled = false,
  onSearchChange,
  onKindChange,
  onStatusChange,
  onPriorityChange,
  onDateRangeChange,
  onClearAll,
}: ActivityToolbarProps) {
  const presets = useMemo(
    () =>
      buildActivityDateRangePresets().map((preset) => ({
        label: preset.label,
        range: preset.range(),
      })),
    [],
  );

  const selectedRange = useMemo((): DateRange | undefined => {
    if (!filters.dateRange) {
      return undefined;
    }
    return dateRangeFromIso(filters.dateRange);
  }, [filters.dateRange]);

  const dateLabel = filters.dateRange
    ? displayActivityDateRange(filters.dateRange)
    : null;

  const hasFilters =
    filters.search.trim().length > 0 ||
    filters.kind !== null ||
    filters.status !== null ||
    filters.priority !== null ||
    filters.dateRange !== null;

  function kindTriggerIcon(kind: ActivityKindFilter) {
    if (kind) {
      const Icon = ACTIVITY_EVENT_META[kind].icon;
      return (
        <Icon
          aria-hidden
          className={cn(
            "size-3.5 shrink-0",
            ACTIVITY_EVENT_META[kind].iconClassName,
          )}
        />
      );
    }
    return (
      <ListFilterIcon
        aria-hidden
        className="shrink-0 text-muted-foreground opacity-90"
      />
    );
  }

  function priorityTriggerIcon(priority: ActivityPriorityFilter) {
    if (priority) {
      return <TodoPriorityIcon priority={priority} />;
    }
    return (
      <ListFilterIcon
        aria-hidden
        className="shrink-0 text-muted-foreground opacity-90"
      />
    );
  }

  function statusTriggerIcon(status: ActivityStatusFilter) {
    if (status) {
      return <TodoStatusIcon status={status} />;
    }
    return (
      <ListFilterIcon
        aria-hidden
        className="shrink-0 text-muted-foreground opacity-90"
      />
    );
  }

  const kindLabel = filters.kind
    ? ACTIVITY_EVENT_META[filters.kind].label
    : null;
  const statusLabel = filters.status ? STATUS_LABELS[filters.status] : null;
  const priorityLabel = filters.priority
    ? PRIORITY_LABELS[filters.priority]
    : null;

  return (
    <div
      aria-label="Activity filters"
      className="flex w-full min-w-0 flex-wrap items-center gap-2"
      role="toolbar"
    >
      <InputGroup
        className={cn(
          TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
          "max-w-sm min-w-[12rem] flex-1 items-center overflow-visible",
        )}
      >
        <InputGroupAddon
          align="inline-start"
          className="h-full shrink-0 ps-2.5 pe-1"
        >
          <InputGroupText className="text-muted-foreground [&_svg]:mx-0 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:opacity-80">
            <SearchIcon aria-hidden />
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search activity by task title"
          disabled={disabled}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks…"
          value={filters.search}
        />
      </InputGroup>

      <Select
        disabled={disabled}
        items={ACTIVITY_KIND_FILTER_ITEMS}
        onValueChange={(value) => {
          if (!value || value === ACTIVITY_FILTER_ALL) {
            onKindChange(null);
            return;
          }
          if (isActivityKind(value)) {
            onKindChange(value);
          }
        }}
        value={filters.kind ?? ACTIVITY_FILTER_ALL}
      >
        <SelectTrigger
          aria-label={kindLabel ? `Action: ${kindLabel}` : "Action type filter"}
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "w-[9.5rem] min-w-0",
          )}
          size="sm"
        >
          <ToolbarFilterTriggerContent icon={kindTriggerIcon(filters.kind)} />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false}>
          {ACTIVITY_KIND_FILTER_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.value === ACTIVITY_FILTER_ALL ? (
                <TodoSelectItemLabel
                  icon={
                    <ListFilterIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground opacity-90"
                    />
                  }
                  label={item.label}
                />
              ) : (
                <TodoSelectItemLabel
                  icon={(() => {
                    const Icon = ACTIVITY_EVENT_META[item.value].icon;
                    return (
                      <Icon
                        aria-hidden
                        className={cn(
                          "size-3.5 shrink-0",
                          ACTIVITY_EVENT_META[item.value].iconClassName,
                        )}
                      />
                    );
                  })()}
                  label={item.label}
                />
              )}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>

      <Select
        disabled={disabled}
        items={ACTIVITY_STATUS_FILTER_ITEMS}
        onValueChange={(value) => {
          if (!value || value === ACTIVITY_FILTER_ALL) {
            onStatusChange(null);
            return;
          }
          if (isTodoStatus(value)) {
            onStatusChange(value);
          }
        }}
        value={filters.status ?? ACTIVITY_FILTER_ALL}
      >
        <SelectTrigger
          aria-label={
            statusLabel ? `Status: ${statusLabel}` : "Todo status filter"
          }
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "w-[9.5rem] min-w-0",
          )}
          size="sm"
        >
          <ToolbarFilterTriggerContent
            icon={statusTriggerIcon(filters.status)}
          />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false} className="min-w-[17.5rem]">
          {ACTIVITY_STATUS_FILTER_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.value === ACTIVITY_FILTER_ALL ? (
                <TodoSelectItemLabel
                  icon={
                    <ListFilterIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground opacity-90"
                    />
                  }
                  label={item.label}
                />
              ) : (
                <TodoStatusSelectRow
                  selected={filters.status === item.value}
                  status={item.value}
                />
              )}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>

      <Select
        disabled={disabled}
        items={ACTIVITY_PRIORITY_FILTER_ITEMS}
        onValueChange={(value) => {
          if (!value || value === ACTIVITY_FILTER_ALL) {
            onPriorityChange(null);
            return;
          }
          if (isTodoPriority(value)) {
            onPriorityChange(value);
          }
        }}
        value={filters.priority ?? ACTIVITY_FILTER_ALL}
      >
        <SelectTrigger
          aria-label={
            priorityLabel
              ? `Priority: ${priorityLabel}`
              : "Todo priority filter"
          }
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "w-[9.5rem] min-w-0",
          )}
          size="sm"
        >
          <ToolbarFilterTriggerContent
            icon={priorityTriggerIcon(filters.priority)}
          />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false} className="min-w-[17.5rem]">
          {ACTIVITY_PRIORITY_FILTER_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.value === ACTIVITY_FILTER_ALL ? (
                <TodoSelectItemLabel
                  icon={
                    <FlagIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground opacity-90"
                    />
                  }
                  label={item.label}
                />
              ) : (
                <TodoPrioritySelectRow
                  priority={item.value}
                  selected={filters.priority === item.value}
                />
              )}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>

      <DateRangePicker
        aria-label={
          dateLabel ? `Activity ${dateLabel}` : "Activity date range filter"
        }
        buttonSize="sm"
        className={cn(
          TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
          "w-[12.5rem] min-w-[12.5rem] max-w-[12.5rem] justify-start gap-1.5 px-2.5 font-normal",
          filters.dateRange && "text-foreground",
        )}
        disabled={disabled}
        formatValue={(range) =>
          displayActivityDateRange(isoRangeFromDateRange(range))
        }
        onChange={(range) => onDateRangeChange(isoRangeFromDateRange(range))}
        placeholder="All dates"
        presets={presets}
        value={selectedRange}
      />

      {hasFilters ? (
        <Button
          className="h-8 gap-1 px-2.5"
          disabled={disabled}
          onClick={onClearAll}
          size="sm"
          type="button"
          variant="ghost"
        >
          <XIcon aria-hidden className="size-3.5" />
          Clear
        </Button>
      ) : null}
    </div>
  );
}
