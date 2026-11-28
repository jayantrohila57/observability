import type { ReactNode } from "react";

import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import {
  TODO_TABLE_PLACEHOLDER_INNER_CLASS,
  TODO_TABLE_PLACEHOLDER_MIN_HEIGHT_CLASS,
} from "../constants/layout";

type TodoTablePlaceholderProps = {
  children: ReactNode;
};

export function TodoTablePlaceholder({ children }: TodoTablePlaceholderProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell className="h-full p-0 align-top" colSpan={7}>
        <div
          className={cn(
            TODO_TABLE_PLACEHOLDER_INNER_CLASS,
            TODO_TABLE_PLACEHOLDER_MIN_HEIGHT_CLASS,
          )}
        >
          {children}
        </div>
      </TableCell>
    </TableRow>
  );
}
