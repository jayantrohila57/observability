import type { ReactNode } from "react";

import { SelectValue } from "@/components/ui/select";

type ToolbarFilterTriggerContentProps = {
  icon: ReactNode;
};

export function ToolbarFilterTriggerContent({
  icon,
}: ToolbarFilterTriggerContentProps) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden pe-0.5">
      <span className="flex shrink-0 items-center [&_svg]:size-3.5">
        {icon}
      </span>
      <SelectValue className="min-w-0 flex-1 truncate" />
    </span>
  );
}
