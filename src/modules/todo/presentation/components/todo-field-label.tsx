import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type TodoFieldLabelProps = {
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
};

export function TodoFieldLabel({
  icon: Icon,
  children,
  className,
}: TodoFieldLabelProps) {
  return (
    <FieldLabel className={cn("inline-flex items-center gap-1.5", className)}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0 opacity-80" />
      {children}
    </FieldLabel>
  );
}
