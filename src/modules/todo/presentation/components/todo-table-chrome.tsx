import {
  AlignLeftIcon,
  CalendarIcon,
  CircleDotIcon,
  FlagIcon,
  ListTodoIcon,
} from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { DEFAULT_LIST_SORT } from "../../domain/todo.constants";
import type {
  TodoListSortBy,
  TodoListSortOrder,
} from "../../domain/todo.types";
import {
  TODO_TABLE_COL_ACTIONS_CLASS,
  TODO_TABLE_COL_DESCRIPTION_CLASS,
  TODO_TABLE_COL_DUE_CLASS,
  TODO_TABLE_COL_PRIORITY_CLASS,
  TODO_TABLE_COL_STATUS_CLASS,
  TODO_TABLE_COL_TITLE_CLASS,
  TODO_TABLE_SELECT_CELL_CLASS,
  TODO_TABLE_SELECT_COLUMN_CLASS,
} from "../constants/layout";
import { TodoTableSortableHead } from "./todo-table-sortable-head";

export const TODO_TABLE_COLGROUP = (
  <colgroup>
    <col className={TODO_TABLE_SELECT_COLUMN_CLASS} />
    <col className={TODO_TABLE_COL_TITLE_CLASS} />
    <col className={TODO_TABLE_COL_DESCRIPTION_CLASS} />
    <col className={TODO_TABLE_COL_STATUS_CLASS} />
    <col className={TODO_TABLE_COL_PRIORITY_CLASS} />
    <col className={TODO_TABLE_COL_DUE_CLASS} />
    <col className={TODO_TABLE_COL_ACTIONS_CLASS} />
  </colgroup>
);

type TodoTableHeaderProps = {
  allSelected: boolean;
  someSelected: boolean;
  selectAllDisabled?: boolean;
  sortBy?: TodoListSortBy;
  sortOrder?: TodoListSortOrder;
  columnSortDisabled?: boolean;
  onToggleAll: (checked: boolean) => void;
  onToggleColumnSort?: (sortBy: TodoListSortBy) => void;
};

export function TodoTableHeader({
  allSelected,
  someSelected,
  selectAllDisabled,
  sortBy = DEFAULT_LIST_SORT.sortBy,
  sortOrder = DEFAULT_LIST_SORT.sortOrder,
  columnSortDisabled,
  onToggleAll,
  onToggleColumnSort,
}: TodoTableHeaderProps) {
  const sortDisabled = columnSortDisabled ?? !onToggleColumnSort;

  const toggleSort = (column: TodoListSortBy) => {
    onToggleColumnSort?.(column);
  };
  return (
    <TableHeader className="bg-card [&_th]:bg-card">
      <TableRow className="border-b border-border hover:bg-transparent">
        <TableHead className={TODO_TABLE_SELECT_CELL_CLASS}>
          <Checkbox
            aria-label="Select all todos on this page"
            checked={allSelected}
            disabled={selectAllDisabled}
            indeterminate={someSelected}
            onCheckedChange={(checked) => onToggleAll(checked === true)}
          />
        </TableHead>
        <TodoTableSortableHead
          activeSortBy={sortBy}
          activeSortOrder={sortOrder}
          disabled={sortDisabled}
          icon={ListTodoIcon}
          label="Task"
          onToggle={toggleSort}
          sortBy="title"
        />
        <TableHead className="hidden font-medium md:table-cell">
          <span className="inline-flex items-center gap-1.5">
            <AlignLeftIcon aria-hidden className="size-3.5 opacity-80" />
            Description
          </span>
        </TableHead>
        <TodoTableSortableHead
          activeSortBy={sortBy}
          activeSortOrder={sortOrder}
          className="hidden sm:table-cell"
          disabled={sortDisabled}
          icon={CircleDotIcon}
          label="Status"
          onToggle={toggleSort}
          sortBy="status"
        />
        <TodoTableSortableHead
          activeSortBy={sortBy}
          activeSortOrder={sortOrder}
          className="hidden md:table-cell"
          disabled={sortDisabled}
          icon={FlagIcon}
          label="Priority"
          onToggle={toggleSort}
          sortBy="priority"
        />
        <TodoTableSortableHead
          activeSortBy={sortBy}
          activeSortOrder={sortOrder}
          className="hidden lg:table-cell"
          disabled={sortDisabled}
          icon={CalendarIcon}
          label="Due"
          onToggle={toggleSort}
          sortBy="dueDate"
        />
        <TableHead className="sr-only">Actions</TableHead>
      </TableRow>
    </TableHeader>
  );
}
