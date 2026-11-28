import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function TodoInsightDetailSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "border-border/60 border-b pb-5 last:border-b-0",
        className,
      )}
    >
      <h3 className="mb-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">
        {title}
      </h3>
      <dl className="flex flex-col gap-3">{children}</dl>
    </section>
  );
}

export function TodoInsightDetailRow({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-1 sm:grid-cols-[minmax(6.5rem,34%)_1fr] sm:items-start sm:gap-x-4",
        className,
      )}
    >
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="min-w-0 text-foreground text-sm">{children}</dd>
    </div>
  );
}
