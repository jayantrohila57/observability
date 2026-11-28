import type { ReactNode } from "react";

import { SelectTrigger, SelectValue } from "@/components/ui/select";

type TodoSelectTriggerValueProps = {
  leading: ReactNode;
  className?: string;
};

export function TodoSelectTriggerValue({
  leading,
  className,
}: TodoSelectTriggerValueProps) {
  return (
    <SelectTrigger className={className}>
      {leading}
      <SelectValue className="min-w-0 flex-1 truncate" />
    </SelectTrigger>
  );
}
