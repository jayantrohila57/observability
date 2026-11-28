import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const ICON_SHELL_OUTER_CLASS = cn(
  "border border-border/90 bg-card/85",
  "ring-1 ring-border/40 backdrop-blur-md",
  "dark:bg-card/70",
  "shrink-0 rounded-xl p-0.5 shadow-none",
);

const ICON_SHELL_INNER_CLASS = cn(
  "flex size-11 items-center justify-center",
  "border border-border/70 bg-popover dark:bg-popover/95",
  "rounded-[calc(var(--radius-xl)-0.125rem)]",
);

type PageHeaderIconShellProps = {
  children: ReactNode;
  className?: string;
};

export function PageHeaderIconShell({
  children,
  className,
}: PageHeaderIconShellProps) {
  return (
    <div className={ICON_SHELL_OUTER_CLASS}>
      <div className={cn(ICON_SHELL_INNER_CLASS, className)}>{children}</div>
    </div>
  );
}
