import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const TODO_SCREEN_CONTENT_CLASS = "flex min-h-0 flex-1 flex-col gap-4";

type TodoScreenContentProps = {
  children: ReactNode;
  className?: string;
};

export function TodoScreenContent({
  children,
  className,
}: TodoScreenContentProps) {
  return (
    <div className={cn(TODO_SCREEN_CONTENT_CLASS, className)}>{children}</div>
  );
}
