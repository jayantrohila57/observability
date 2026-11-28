import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { formatIntegerCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";

type ChartTooltipCardProps = {
  className?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  title?: string;
  subtitle?: string;
  value?: number | string;
  valueLabel?: string;
  footer?: ReactNode;
};

export function ChartTooltipCard({
  className,
  icon: TooltipIcon,
  iconClassName,
  title,
  subtitle,
  value,
  valueLabel,
  footer,
}: ChartTooltipCardProps) {
  const hasHeader = Boolean(title || subtitle || TooltipIcon);

  return (
    <div
      className={cn(
        "flex min-w-[10.5rem] flex-col gap-2 rounded-lg border border-border bg-popover px-3 py-2.5 text-xs shadow-lg",
        hasHeader && (value !== undefined || footer) && "min-h-[4.5rem]",
        className,
      )}
    >
      {hasHeader ? (
        <div className="flex items-start gap-1.5">
          {TooltipIcon ? (
            <TooltipIcon
              aria-hidden
              className={cn("mt-0.5 size-3.5 shrink-0", iconClassName)}
            />
          ) : null}
          <div className="min-w-0 space-y-0.5">
            {title ? (
              <p className="font-medium text-foreground text-xs">{title}</p>
            ) : null}
            {subtitle ? (
              <p className="text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
        </div>
      ) : null}
      {value !== undefined ? (
        <p className="font-semibold text-foreground text-sm tabular-nums leading-none">
          {typeof value === "number" ? formatIntegerCount(value) : value}
          {valueLabel ? (
            <span className="font-normal text-muted-foreground text-xs">
              {" "}
              {valueLabel}
            </span>
          ) : null}
        </p>
      ) : null}
      {footer ? (
        <div className="text-muted-foreground leading-snug">{footer}</div>
      ) : null}
    </div>
  );
}
