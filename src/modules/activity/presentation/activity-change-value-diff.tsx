import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

import type { ActivityChangeLine } from "../domain/activity-changes";

const BEFORE_CELL_CLASS = cn(
  "whitespace-normal break-words bg-destructive/10 text-destructive",
  "line-through decoration-destructive/40 dark:bg-destructive/16",
);

const AFTER_CELL_CLASS = cn(
  "whitespace-normal break-words bg-success/12 font-medium text-success-foreground",
  "dark:bg-success/16",
);

type ActivityChangeValueDiffListProps = {
  lines: ActivityChangeLine[];
};

export function ActivityChangeValueDiffList({
  lines,
}: ActivityChangeValueDiffListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border/70">
      <Table className="text-xs">
        <TableHeader className="bg-muted/30 [&_tr]:border-border/70">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 w-[26%] min-w-20 px-2 py-1">
              Field
            </TableHead>
            <TableHead className="h-8 w-[37%] px-2 py-1 text-destructive">
              Before
            </TableHead>
            <TableHead className="h-8 w-[37%] px-2 py-1 text-success-foreground">
              After
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <TableRow
              className="border-border/60 hover:bg-transparent"
              key={line.field}
            >
              <TableCell className="px-2 py-1.5 font-medium text-foreground/90 align-top">
                {line.fieldLabel}
              </TableCell>
              <TableCell
                className={cn("px-2 py-1.5 align-top", BEFORE_CELL_CLASS)}
              >
                <span className="sr-only">Previous value: </span>
                {line.from}
              </TableCell>
              <TableCell
                className={cn("px-2 py-1.5 align-top", AFTER_CELL_CLASS)}
              >
                <span className="sr-only">New value: </span>
                {line.to}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
