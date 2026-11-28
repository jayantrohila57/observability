import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import {
  TODO_FLOATING_SHELL_PANEL_INNER_CLASS,
  TODO_FLOATING_SHELL_PANEL_OUTER_CLASS,
} from "../constants/floating-shell";

type TodoFloatingPanelShellProps = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Grow to fill remaining page height (todo list card). */
  fill?: boolean;
};

export function TodoFloatingPanelShell({
  children,
  className,
  innerClassName,
  fill,
}: TodoFloatingPanelShellProps) {
  return (
    <div
      className={cn(
        TODO_FLOATING_SHELL_PANEL_OUTER_CLASS,
        fill ? "flex min-h-0 flex-1 flex-col" : "shrink-0",
        className,
      )}
    >
      <div
        className={cn(
          TODO_FLOATING_SHELL_PANEL_INNER_CLASS,
          fill && "flex min-h-0 flex-1 flex-col",
          innerClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
