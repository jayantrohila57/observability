"use client";

import { CalendarIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const dropdownFrom = new Date(2020, 0);
const dropdownTo = new Date(2035, 11);

export type DateRangePickerPreset = {
  label: string;
  range: DateRange;
};

export type DateRangePickerProps = {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  presets?: DateRangePickerPreset[];
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  buttonSize?: ButtonProps["size"];
  "aria-label"?: string;
  formatValue?: (range: DateRange) => string;
  /** Close popover after Apply (default true). */
  closeOnApply?: boolean;
};

function isCompleteRange(
  range: DateRange | undefined,
): range is Required<DateRange> {
  return Boolean(range?.from && range?.to);
}

export function DateRangePicker({
  value,
  onChange,
  presets = [],
  placeholder = "Pick a date range",
  disabled,
  id,
  className,
  buttonSize = "default",
  "aria-label": ariaLabel,
  formatValue,
  closeOnApply = true,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<Date>(
    () => value?.to ?? value?.from ?? new Date(),
  );
  const [draft, setDraft] = useState<DateRange | undefined>(value);

  useEffect(() => {
    if (!open) {
      setDraft(value);
      const anchor = value?.to ?? value?.from;
      if (anchor) {
        setMonth(anchor);
      }
    }
  }, [open, value]);

  const label = useMemo(() => {
    if (!isCompleteRange(value)) {
      return placeholder;
    }
    if (formatValue) {
      return formatValue(value);
    }
    return placeholder;
  }, [formatValue, placeholder, value]);

  const applyRange = (range: DateRange | undefined) => {
    onChange?.(range);
    if (closeOnApply) {
      setOpen(false);
    }
  };

  const onApply = () => {
    if (!isCompleteRange(draft)) {
      return;
    }
    applyRange(draft);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        disabled={disabled}
        id={id}
        render={
          <Button
            className={cn(
              "w-full justify-start gap-2 text-left font-normal",
              !isCompleteRange(value) && "text-muted-foreground",
              className,
            )}
            aria-label={ariaLabel}
            disabled={disabled}
            size={buttonSize}
            type="button"
            variant="outline"
          />
        }
      >
        <CalendarIcon aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverPopup align="start" className="w-auto p-0">
        <div className="flex max-sm:flex-col">
          {presets.length > 0 ? (
            <div className="relative py-3 max-sm:order-1 max-sm:border-t sm:w-36">
              <div className="h-full sm:border-e">
                <div className="flex flex-col gap-0.5 px-2">
                  {presets.map((preset) => (
                    <Button
                      className="h-8 w-full justify-start px-2 font-normal"
                      key={preset.label}
                      onClick={() => {
                        setDraft(preset.range);
                        setMonth(
                          preset.range.to ?? preset.range.from ?? new Date(),
                        );
                        applyRange(preset.range);
                      }}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
          <div className="min-w-0 p-2">
            <Calendar
              captionLayout="dropdown"
              endMonth={dropdownTo}
              mode="range"
              navLayout="after"
              month={month}
              onMonthChange={setMonth}
              onSelect={(next) => {
                setDraft(next);
              }}
              selected={draft}
              startMonth={dropdownFrom}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t p-2">
          <Button
            className="flex-1"
            disabled={!isCompleteRange(draft)}
            onClick={onApply}
            size="sm"
            type="button"
          >
            Apply range
          </Button>
          {isCompleteRange(value) ? (
            <Button
              onClick={() => {
                setDraft(undefined);
                applyRange(undefined);
              }}
              size="sm"
              type="button"
              variant="ghost"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </PopoverPopup>
    </Popover>
  );
}
