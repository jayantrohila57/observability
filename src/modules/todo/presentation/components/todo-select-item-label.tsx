import type { ReactNode } from "react";

type TodoSelectItemLabelProps = {
  icon: ReactNode;
  label: string;
};

export function TodoSelectItemLabel({ icon, label }: TodoSelectItemLabelProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {icon}
      <span className="truncate">{label}</span>
    </span>
  );
}
