import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type PageLayoutProps = {
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  description?: ReactNode;
  heading?: ReactNode;
  title?: ReactNode;
};

export function PageLayout({
  action,
  children,
  className,
  description,
  heading,
  title,
}: PageLayoutProps) {
  const headerContent =
    heading ??
    (title ? (
      <div className="min-w-0 space-y-1">
        <h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
        {description ? (
          <p className="text-muted-foreground text-sm">{description}</p>
        ) : null}
      </div>
    ) : null);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-1 flex-col gap-4",
        className,
      )}
    >
      {headerContent ? (
        <header className="flex shrink-0 items-start justify-between gap-4">
          <div className="min-w-0 flex-1">{headerContent}</div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
