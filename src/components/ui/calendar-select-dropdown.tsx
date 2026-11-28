"use client";

import type { DropdownProps } from "@daypicker/react";
import type * as React from "react";

import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CalendarSelectDropdown({
  options,
  value,
  onChange,
  disabled,
  "aria-label": ariaLabel,
}: DropdownProps): React.ReactElement {
  const selected = value?.toString() ?? "";
  const items =
    options?.map((option) => ({
      label: option.label,
      value: option.value.toString(),
      disabled: option.disabled,
    })) ?? [];

  return (
    <Select
      disabled={disabled}
      items={items}
      onValueChange={(newValue) => {
        if (!onChange || newValue === null) {
          return;
        }
        onChange({
          target: { value: newValue },
        } as React.ChangeEvent<HTMLSelectElement>);
      }}
      value={selected}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="h-8 min-h-8 w-[5.75rem] min-w-0 gap-1 px-2 sm:min-h-7"
        size="sm"
      >
        <SelectValue className="min-w-0 flex-1 truncate" />
      </SelectTrigger>
      <SelectPopup alignItemWithTrigger={false} className="max-h-60">
        {options?.map((option) => (
          <SelectItem
            disabled={option.disabled}
            key={option.value.toString()}
            value={option.value.toString()}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
