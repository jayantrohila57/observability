"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const dropdownFrom = new Date(2020, 0);
const dropdownTo = new Date(2035, 11);

export type DatePickerProps = {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  buttonSize?: ButtonProps["size"];
  "aria-label"?: string;
  /** Compact label when a date is selected (defaults to date-fns `PPP`). */
  formatValue?: (date: Date) => string;
};

/** Date picker built from Calendar + Popover (coss ui pattern). */
export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  id,
  className,
  buttonSize = "default",
  "aria-label": ariaLabel,
  formatValue,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        disabled={disabled}
        id={id}
        render={
          <Button
            className={cn(
              "w-full justify-start gap-2 text-left font-normal",
              !value && "text-muted-foreground",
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
        <CalendarIcon aria-hidden="true" />
        {value ? (
          <span className="truncate">
            {formatValue ? formatValue(value) : format(value, "PPP")}
          </span>
        ) : (
          <span>{placeholder}</span>
        )}
      </PopoverTrigger>
      <PopoverPopup align="start" className="w-auto p-0">
        <Calendar
          captionLayout="dropdown"
          defaultMonth={value}
          endMonth={dropdownTo}
          mode="single"
          navLayout="after"
          onSelect={(date) => {
            onChange?.(date);
            if (date) {
              setOpen(false);
            }
          }}
          selected={value}
          startMonth={dropdownFrom}
        />
        {value ? (
          <div className="border-t p-2">
            <Button
              className="w-full"
              onClick={() => {
                onChange?.(undefined);
                setOpen(false);
              }}
              size="sm"
              type="button"
              variant="ghost"
            >
              Clear date
            </Button>
          </div>
        ) : null}
      </PopoverPopup>
    </Popover>
  );
}
