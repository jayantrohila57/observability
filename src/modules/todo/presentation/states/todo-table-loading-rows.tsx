import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import {
  TODO_TABLE_COL_DESCRIPTION_CLASS,
  TODO_TABLE_COL_TITLE_CLASS,
  TODO_TABLE_ROW_MIN_HEIGHT_CLASS,
  TODO_TABLE_SELECT_CELL_CLASS,
} from "../constants/layout";

type TodoTableLoadingRowsProps = {
  rowCount: number;
};

export function TodoTableLoadingRows({ rowCount }: TodoTableLoadingRowsProps) {
  return (
    <>
      {Array.from(
        { length: rowCount },
        (_, index) => `todo-skeleton-row-${index}`,
      ).map((rowKey) => (
        <TableRow
          className={cn("align-top", TODO_TABLE_ROW_MIN_HEIGHT_CLASS)}
          key={rowKey}
        >
          <TableCell className={TODO_TABLE_SELECT_CELL_CLASS}>
            <Skeleton className="size-4" />
          </TableCell>
          <TableCell
            className={cn("whitespace-normal py-3", TODO_TABLE_COL_TITLE_CLASS)}
          >
            <Skeleton className="h-4 w-[85%]" />
          </TableCell>
          <TableCell
            className={cn(
              "hidden whitespace-normal py-3 md:table-cell",
              TODO_TABLE_COL_DESCRIPTION_CLASS,
            )}
          >
            <Skeleton className="h-4 w-[85%]" />
          </TableCell>
          <TableCell className="hidden sm:table-cell">
            <Skeleton className="h-6 w-[5.5rem] max-w-full rounded-full" />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            <Skeleton className="h-6 w-[5rem] max-w-full rounded-full" />
          </TableCell>
          <TableCell className="hidden lg:table-cell">
            <Skeleton className="h-4 w-[5.25rem] max-w-full" />
          </TableCell>
          <TableCell className="text-end">
            <Skeleton className="ms-auto size-8 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
