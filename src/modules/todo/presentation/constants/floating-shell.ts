import { cn } from "@/lib/utils";

/** Shared gap frame (border + ring). Shadow applied per variant below. */
const TODO_FLOATING_SHELL_FRAME_CLASS = cn(
  "border border-border/90 bg-card/85",
  "ring-1 ring-border/40 backdrop-blur-md",
  "dark:bg-card/70",
  "p-1",
);

/** Inner surface inside the shell gap. */
const TODO_FLOATING_SHELL_INNER_BASE_CLASS = cn(
  "border border-border/70 bg-popover dark:bg-popover/95",
);

/** Floating bulk bar — keep lift shadow. */
export const TODO_FLOATING_SHELL_PILL_OUTER_CLASS = cn(
  TODO_FLOATING_SHELL_FRAME_CLASS,
  "max-w-[min(100%,48rem)] rounded-full shadow-lg dark:shadow-black/40",
);

export const TODO_FLOATING_SHELL_PILL_INNER_CLASS = cn(
  TODO_FLOATING_SHELL_INNER_BASE_CLASS,
  "rounded-full text-popover-foreground shadow-sm",
);

/** Stats + table panels — frame only, no drop shadow. */
export const TODO_FLOATING_SHELL_PANEL_OUTER_CLASS = cn(
  TODO_FLOATING_SHELL_FRAME_CLASS,
  "rounded-2xl shadow-none",
);

export const TODO_FLOATING_SHELL_PANEL_INNER_CLASS = cn(
  TODO_FLOATING_SHELL_INNER_BASE_CLASS,
  "overflow-hidden rounded-[calc(var(--radius-2xl)-0.25rem)] shadow-none",
);
