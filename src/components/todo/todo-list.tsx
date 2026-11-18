"use client";

import {
  type ColumnDef,
  columnSizingFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowUpDownIcon,
  CheckIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Frame, FrameFooter } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Sheet, SheetPopup } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type Todo,
  TodoForm,
  type TodoInput,
  type TodoStatus,
} from "./todo-create-form";

const statusLabels: Record<TodoStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

const statusColors: Record<TodoStatus, string> = {
  todo: "bg-muted-foreground",
  in_progress: "bg-blue-500",
  done: "bg-emerald-500",
};

const initialTodos: Todo[] = [
  {
    id: "1",
    title: "Review requirements",
    description: "Confirm edge cases with the client",
    status: "done",
    priority: "high",
    dueDate: "2026-11-17",
  },
  {
    id: "2",
    title: "Design onboarding screens",
    description: "Create desktop and mobile variants",
    status: "in_progress",
    priority: "high",
    dueDate: "2026-11-20",
  },
  {
    id: "3",
    title: "Add authentication",
    description: "Connect the login and signup flows",
    status: "todo",
    priority: "high",
    dueDate: "2026-11-22",
  },
  {
    id: "4",
    title: "Write API tests",
    description: null,
    status: "todo",
    priority: "medium",
    dueDate: "2026-11-25",
  },
  {
    id: "5",
    title: "Improve loading states",
    description: "Add skeletons to the dashboard",
    status: "in_progress",
    priority: "medium",
    dueDate: "2026-11-26",
  },
  {
    id: "6",
    title: "Document deployment",
    description: null,
    status: "todo",
    priority: "low",
    dueDate: null,
  },
  {
    id: "7",
    title: "Review database indexes",
    description: null,
    status: "todo",
    priority: "medium",
    dueDate: null,
  },
  {
    id: "8",
    title: "Fix form validation",
    description: null,
    status: "done",
    priority: "high",
    dueDate: "2026-11-15",
  },
  {
    id: "9",
    title: "Check mobile navigation",
    description: null,
    status: "todo",
    priority: "medium",
    dueDate: "2026-11-28",
  },
  {
    id: "10",
    title: "Add audit logs",
    description: null,
    status: "todo",
    priority: "low",
    dueDate: null,
  },
  {
    id: "11",
    title: "Review accessibility",
    description: null,
    status: "in_progress",
    priority: "medium",
    dueDate: "2026-11-29",
  },
  {
    id: "12",
    title: "Prepare release notes",
    description: null,
    status: "todo",
    priority: "low",
    dueDate: "2026-11-30",
  },
];

const features = tableFeatures({
  columnSizingFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

type TodoActions = {
  edit: (todo: Todo) => void;
  setStatus: (id: string, status: TodoStatus) => void;
  requestDelete: (ids: string[]) => void;
};

function createColumns(
  actions: TodoActions,
): ColumnDef<typeof features, Todo>[] {
  return [
    {
      id: "select",
      size: 40,
      enableSorting: false,
      header: ({ table }) => {
        const all = table.getIsAllPageRowsSelected();
        return (
          <Checkbox
            aria-label="Select all todos on this page"
            checked={all}
            indeterminate={table.getIsSomePageRowsSelected() && !all}
            onCheckedChange={(checked) =>
              table.toggleAllPageRowsSelected(!!checked)
            }
          />
        );
      },
      cell: ({ row }) => (
        <Checkbox
          aria-label={`Select ${row.original.title}`}
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(!!checked)}
        />
      ),
    },
    {
      accessorKey: "title",
      size: 320,
      header: ({ column }) => (
        <button
          className="flex items-center gap-2 font-medium"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          type="button"
        >
          Task <ArrowUpDownIcon className="size-4" />
        </button>
      ),
      cell: ({ row }) => (
        <div className="min-w-0">
          <p
            className={
              row.original.status === "done"
                ? "truncate font-medium text-muted-foreground line-through"
                : "truncate font-medium"
            }
          >
            {row.original.title}
          </p>
          {row.original.description && (
            <p className="truncate text-sm text-muted-foreground">
              {row.original.description}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      size: 140,
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${statusColors[row.original.status]}`}
          />
          {statusLabels[row.original.status]}
        </Badge>
      ),
    },
    {
      accessorKey: "priority",
      size: 110,
      header: "Priority",
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.priority}
        </Badge>
      ),
    },
    {
      accessorKey: "dueDate",
      size: 130,
      header: ({ column }) => (
        <button
          className="flex items-center gap-2 font-medium"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          type="button"
        >
          Due Date <ArrowUpDownIcon className="size-4" />
        </button>
      ),
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {row.original.dueDate
            ? new Date(`${row.original.dueDate}T12:00:00`).toLocaleDateString(
                "en-IN",
                { day: "2-digit", month: "short", year: "numeric" },
              )
            : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      size: 56,
      enableSorting: false,
      cell: ({ row }) => {
        const todo = row.original;
        const done = todo.status === "done";
        return (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  aria-label={`Actions for ${todo.title}`}
                  size="icon"
                  variant="ghost"
                />
              }
            >
              <EllipsisIcon className="size-4" />
            </MenuTrigger>
            <MenuPopup align="end">
              <MenuItem onClick={() => actions.edit(todo)}>
                <PencilIcon /> Edit
              </MenuItem>
              <MenuItem
                onClick={() =>
                  actions.setStatus(todo.id, done ? "todo" : "done")
                }
              >
                {done ? <RotateCcwIcon /> : <CheckIcon />}
                {done ? "Reopen" : "Mark complete"}
              </MenuItem>
              {todo.status !== "in_progress" && (
                <MenuItem
                  onClick={() => actions.setStatus(todo.id, "in_progress")}
                >
                  <RotateCcwIcon /> Move to in progress
                </MenuItem>
              )}
              <MenuSeparator />
              <MenuItem
                onClick={() => actions.requestDelete([todo.id])}
                variant="destructive"
              >
                <Trash2Icon /> Delete
              </MenuItem>
            </MenuPopup>
          </Menu>
        );
      },
    },
  ];
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);

  const columns = useMemo(
    () =>
      createColumns({
        edit: (todo) => {
          setEditing(todo);
          setSheetOpen(true);
        },
        setStatus: (id, status) =>
          setTodos((current) =>
            current.map((todo) =>
              todo.id === id ? { ...todo, status } : todo,
            ),
          ),
        requestDelete: setPendingDeleteIds,
      }),
    [],
  );

  const filteredTodos = useMemo(
    () =>
      todos.filter((todo) =>
        `${todo.title} ${todo.description ?? ""}`
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
      ),
    [todos, query],
  );

  const table = useTable(
    {
      columns,
      data: filteredTodos,
      getRowId: (todo) => todo.id,
      features,
      enableSortingRemoval: false,
      initialState: {
        pagination: { pageIndex: 0, pageSize: 10 },
        sorting: [{ id: "title", desc: false }],
      },
    },
    (state) => ({
      pagination: state.pagination,
      rowSelection: state.rowSelection,
      sorting: state.sorting,
    }),
  );

  const selectedIds = table.getSelectedRowIds();
  const selectedCount = selectedIds.length;

  const saveTodo = (input: TodoInput) => {
    setTodos((current) =>
      editing
        ? current.map((todo) =>
            todo.id === editing.id ? { ...todo, ...input } : todo,
          )
        : [{ id: crypto.randomUUID(), ...input }, ...current],
    );
    table.resetRowSelection();
    table.setPageIndex(0);
    setSheetOpen(false);
    setEditing(null);
  };

  const completeSelected = () => {
    const ids = new Set(selectedIds);
    setTodos((current) =>
      current.map((todo) =>
        ids.has(todo.id) ? { ...todo, status: "done" } : todo,
      ),
    );
    table.resetRowSelection();
  };

  const deleteSelected = () => {
    const ids = new Set(pendingDeleteIds);
    setTodos((current) => current.filter((todo) => !ids.has(todo.id)));
    table.resetRowSelection();
    table.setPageIndex(0);
    setPendingDeleteIds([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          aria-label="Search todos"
          className="max-w-sm"
          onChange={(event) => {
            setQuery(event.target.value);
            table.setPageIndex(0);
            table.resetRowSelection();
          }}
          placeholder="Search todos..."
          value={query}
        />
        {selectedCount > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {selectedCount} selected
            </span>
            <Button onClick={completeSelected} size="sm" variant="outline">
              <CheckIcon className="size-4" /> Complete
            </Button>
            <Button
              onClick={() => setPendingDeleteIds([...selectedIds])}
              size="sm"
              variant="destructive-outline"
            >
              <Trash2Icon className="size-4" /> Delete
            </Button>
          </div>
        )}
      </div>

      <Frame className="w-full">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[800px] table-fixed" variant="card">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow className="hover:bg-transparent" key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.column.getSize()}px` }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    key={row.id}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    className="h-24 text-center text-muted-foreground"
                    colSpan={columns.length}
                  >
                    No todos found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <FrameFooter className="flex items-center justify-between gap-2 p-2">
          <p className="text-sm text-muted-foreground">
            {filteredTodos.length} tasks · Page{" "}
            {table.state.pagination.pageIndex + 1} of{" "}
            {Math.max(1, table.getPageCount())}
          </p>
          <Pagination className="justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  render={
                    <Button
                      disabled={!table.getCanPreviousPage()}
                      onClick={() => table.previousPage()}
                      size="sm"
                      variant="outline"
                    />
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  render={
                    <Button
                      disabled={!table.getCanNextPage()}
                      onClick={() => table.nextPage()}
                      size="sm"
                      variant="outline"
                    />
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </FrameFooter>
      </Frame>

      <AlertDialog
        open={pendingDeleteIds.length > 0}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteIds([]);
        }}
      >
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {pendingDeleteIds.length === 1 ? "todo" : "todos"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {pendingDeleteIds.length}{" "}
              {pendingDeleteIds.length === 1 ? "task" : "tasks"}. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline" />}>
              Cancel
            </AlertDialogClose>
            <Button onClick={deleteSelected} variant="destructive">
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
