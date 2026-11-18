"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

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
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Fieldset, FieldsetLegend } from "@/components/ui/fieldset";
import { Form } from "@/components/ui/form";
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
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { client, orpc } from "@/orpc/client";

type TodoStatus = "todo" | "in_progress" | "done";
type TodoPriority = "low" | "medium" | "high";

type Todo = {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate: string | null;
};

type TodoInput = Omit<Todo, "id">;

const PAGE_SIZE = 10;
const statuses: { label: string; value: TodoStatus }[] = [
  { label: "To do", value: "todo" },
  { label: "In progress", value: "in_progress" },
  { label: "Done", value: "done" },
];
const priorities: { label: string; value: TodoPriority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];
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

function emptyInput(): TodoInput {
  return {
    title: "",
    description: null,
    status: "todo",
    priority: "medium",
    dueDate: null,
  };
}

function displayDueDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TodoList() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [form, setForm] = useState<TodoInput>(emptyInput);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const todosQuery = useQuery(
    orpc.todo.list.queryOptions({
      input: {
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
      },
    }),
  );

  const todos = todosQuery.data?.items ?? [];
  const total = todosQuery.data?.total ?? 0;
  const totalPages = Math.max(1, todosQuery.data?.totalPages ?? 1);
  const visibleIds = todos.map((todo) => todo.id);
  const selectedVisibleIds = visibleIds.filter((id) =>
    selectedIds.includes(id),
  );
  const allSelected =
    visibleIds.length > 0 && selectedVisibleIds.length === visibleIds.length;
  const someSelected = selectedVisibleIds.length > 0 && !allSelected;

  const invalidateTodos = () =>
    queryClient.invalidateQueries({ queryKey: orpc.todo.list.key() });

  const createTodo = useMutation(orpc.todo.create.mutationOptions());
  const updateTodo = useMutation(orpc.todo.update.mutationOptions());
  const deleting = useMutation(orpc.todo.delete.mutationOptions());
  const isMutating =
    createTodo.isPending ||
    updateTodo.isPending ||
    deleting.isPending ||
    bulkLoading;

  function openCreate() {
    setEditing(null);
    setForm(emptyInput());
    setFormError(null);
    setSheetOpen(true);
  }

  function openEdit(todo: Todo) {
    setEditing(todo);
    setForm({
      title: todo.title,
      description: todo.description,
      status: todo.status,
      priority: todo.priority,
      dueDate: todo.dueDate,
    });
    setFormError(null);
    setSheetOpen(true);
  }

  function updateField<K extends keyof TodoInput>(
    field: K,
    value: TodoInput[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  async function saveTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isMutating) return;

    const input: TodoInput = {
      ...form,
      title: form.title.trim(),
      description: form.description?.trim() || null,
      dueDate: form.dueDate || null,
    };

    if (!input.title) {
      setFormError("A title is required.");
      return;
    }
    if (input.title.length > 160) {
      setFormError("Title cannot exceed 160 characters.");
      return;
    }
    if (input.description && input.description.length > 2000) {
      setFormError("Description cannot exceed 2000 characters.");
      return;
    }

    setFormError(null);
    try {
      if (editing) {
        await updateTodo.mutateAsync({ id: editing.id, data: input });
      } else {
        await createTodo.mutateAsync(input);
      }
      await invalidateTodos();
      setSheetOpen(false);
      setEditing(null);
      setForm(emptyInput());
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "Unable to save todo.",
      );
    }
  }

  async function changeStatus(id: string, status: TodoStatus) {
    if (isMutating) return;
    setActionError(null);
    try {
      await updateTodo.mutateAsync({ id, data: { status } });
      await invalidateTodos();
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "Unable to update status.",
      );
    }
  }

  function toggleSelection(id: string, checked: boolean) {
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, id])]
        : current.filter((item) => item !== id),
    );
  }

  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? visibleIds : []);
  }

  async function completeSelected() {
    if (isMutating || selectedIds.length === 0) return;
    const ids = [...selectedIds];
    setBulkLoading(true);
    setActionError(null);
    try {
      const results = await Promise.allSettled(
        ids.map((id) => client.todo.update({ id, data: { status: "done" } })),
      );
      const failedIds = ids.filter(
        (_, index) => results[index]?.status === "rejected",
      );
      setSelectedIds(failedIds);
      if (failedIds.length > 0) {
        setActionError(
          `${failedIds.length} task(s) could not be completed. The failed tasks remain selected.`,
        );
      }
      await invalidateTodos();
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "Bulk update failed.",
      );
    } finally {
      setBulkLoading(false);
    }
  }

  async function confirmDelete() {
    if (isMutating || pendingDeleteIds.length === 0) return;
    const ids = [...pendingDeleteIds];
    setBulkLoading(true);
    setActionError(null);
    try {
      const results = await Promise.allSettled(
        ids.map((id) => client.todo.delete({ id })),
      );
      const failedIds = ids.filter(
        (_, index) => results[index]?.status === "rejected",
      );
      const successfulIds = ids.filter((id) => !failedIds.includes(id));
      setSelectedIds((current) =>
        current.filter((id) => !successfulIds.includes(id)),
      );
      setPendingDeleteIds(failedIds);
      if (failedIds.length > 0) {
        setActionError(
          `${failedIds.length} task(s) could not be deleted. Retry from the confirmation dialog.`,
        );
      }
      await invalidateTodos();
      if (
        failedIds.length === 0 &&
        page > 1 &&
        todos.length <= successfulIds.length
      ) {
        setPage((current) => Math.max(1, current - 1));
      }
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "Unable to delete todos.",
      );
    } finally {
      setBulkLoading(false);
    }
  }

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
    setSelectedIds([]);
  }

  function changePage(nextPage: number) {
    if (nextPage < 1 || nextPage > totalPages || todosQuery.isFetching) return;
    setPage(nextPage);
    setSelectedIds([]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          aria-label="Search todos"
          className="max-w-sm"
          onChange={(event) => changeSearch(event.target.value)}
          placeholder="Search todos..."
          value={search}
        />
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <span className="text-sm text-muted-foreground">
                {selectedIds.length} selected
              </span>
              <Button
                disabled={isMutating}
                onClick={completeSelected}
                size="sm"
                variant="outline"
              >
                <CheckIcon className="size-4" /> Complete
              </Button>
              <Button
                disabled={isMutating}
                onClick={() => setPendingDeleteIds([...selectedIds])}
                size="sm"
                variant="destructive-outline"
              >
                <Trash2Icon className="size-4" /> Delete
              </Button>
            </>
          )}
          <Button disabled={isMutating} onClick={openCreate} size="sm">
            <PlusIcon className="size-4" /> Create Todo
          </Button>
        </div>
      </div>

      {actionError && (
        <p className="text-sm text-destructive" role="alert">
          {actionError}
        </p>
      )}
      {todosQuery.isError && (
        <div className="flex items-center justify-between rounded-lg border border-destructive/30 p-4">
          <p className="text-sm text-destructive">{todosQuery.error.message}</p>
          <Button
            onClick={() => void todosQuery.refetch()}
            size="sm"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      )}

      <Frame className="w-full">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[800px] table-fixed" variant="card">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12">
                  <Checkbox
                    aria-label="Select all todos on this page"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onCheckedChange={(checked) => toggleAll(checked === true)}
                  />
                </TableHead>
                <TableHead className="w-[320px]">Task</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-14" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {todosQuery.isPending ? (
                <TableRow>
                  <TableCell
                    className="h-24 text-center text-muted-foreground"
                    colSpan={6}
                  >
                    Loading todos...
                  </TableCell>
                </TableRow>
              ) : todosQuery.isError ? (
                <TableRow>
                  <TableCell
                    className="h-24 text-center text-destructive"
                    colSpan={6}
                  >
                    Unable to load todos.
                  </TableCell>
                </TableRow>
              ) : todos.length === 0 ? (
                <TableRow>
                  <TableCell
                    className="h-24 text-center text-muted-foreground"
                    colSpan={6}
                  >
                    No todos found.
                  </TableCell>
                </TableRow>
              ) : (
                todos.map((todo) => (
                  <TableRow
                    data-state={
                      selectedIds.includes(todo.id) ? "selected" : undefined
                    }
                    key={todo.id}
                  >
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${todo.title}`}
                        checked={selectedIds.includes(todo.id)}
                        onCheckedChange={(checked) =>
                          toggleSelection(todo.id, checked === true)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p
                          className={
                            todo.status === "done"
                              ? "truncate font-medium text-muted-foreground line-through"
                              : "truncate font-medium"
                          }
                        >
                          {todo.title}
                        </p>
                        {todo.description && (
                          <p className="truncate text-sm text-muted-foreground">
                            {todo.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${statusColors[todo.status]}`}
                        />
                        {statusLabels[todo.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="capitalize" variant="outline">
                        {todo.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="whitespace-nowrap text-sm text-muted-foreground">
                        {displayDueDate(todo.dueDate)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Menu>
                        <MenuTrigger
                          render={
                            <Button
                              aria-label={`Actions for ${todo.title}`}
                              disabled={isMutating}
                              size="icon"
                              variant="ghost"
                            />
                          }
                        >
                          <EllipsisIcon className="size-4" />
                        </MenuTrigger>
                        <MenuPopup align="end">
                          <MenuItem onClick={() => openEdit(todo)}>
                            <PencilIcon /> Edit
                          </MenuItem>
                          <MenuItem
                            onClick={() =>
                              void changeStatus(
                                todo.id,
                                todo.status === "done" ? "todo" : "done",
                              )
                            }
                          >
                            {todo.status === "done" ? (
                              <RotateCcwIcon />
                            ) : (
                              <CheckIcon />
                            )}
                            {todo.status === "done"
                              ? "Reopen"
                              : "Mark complete"}
                          </MenuItem>
                          {todo.status !== "in_progress" && (
                            <MenuItem
                              onClick={() =>
                                void changeStatus(todo.id, "in_progress")
                              }
                            >
                              <RotateCcwIcon /> Move to in progress
                            </MenuItem>
                          )}
                          <MenuSeparator />
                          <MenuItem
                            onClick={() => setPendingDeleteIds([todo.id])}
                            variant="destructive"
                          >
                            <Trash2Icon /> Delete
                          </MenuItem>
                        </MenuPopup>
                      </Menu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <FrameFooter className="flex items-center justify-between gap-2 p-2">
          <p className="text-sm text-muted-foreground">
            {total} tasks · Page {page} of {totalPages}
            {todosQuery.isFetching && !todosQuery.isPending
              ? " · Updating..."
              : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              disabled={page <= 1 || todosQuery.isFetching}
              onClick={() => changePage(page - 1)}
              size="sm"
              variant="outline"
            >
              Previous
            </Button>
            <Button
              disabled={page >= totalPages || todosQuery.isFetching}
              onClick={() => changePage(page + 1)}
              size="sm"
              variant="outline"
            >
              Next
            </Button>
          </div>
        </FrameFooter>
      </Frame>

      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          if (!isMutating) setSheetOpen(open);
        }}
      >
        <SheetPopup>
          <SheetHeader>
            <SheetTitle>{editing ? "Edit Todo" : "Create Todo"}</SheetTitle>
            <SheetDescription>
              {editing
                ? "Update the task details."
                : "Add a new task to your list."}
            </SheetDescription>
          </SheetHeader>
          <Form className="contents" onSubmit={saveTodo}>
            <SheetPanel>
              <Fieldset
                className="flex w-full flex-col gap-6"
                disabled={isMutating}
              >
                <FieldsetLegend>Task Details</FieldsetLegend>
                <Field>
                  <FieldLabel htmlFor="todo-title">Title</FieldLabel>
                  <Input
                    autoFocus
                    id="todo-title"
                    maxLength={160}
                    name="title"
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    placeholder="What needs to be done?"
                    required
                    value={form.title}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="todo-description">
                    Description
                  </FieldLabel>
                  <Textarea
                    id="todo-description"
                    maxLength={2000}
                    name="description"
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    placeholder="Add optional details..."
                    rows={4}
                    value={form.description ?? ""}
                  />
                  <FieldDescription>Optional task details.</FieldDescription>
                </Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="todo-status">Status</FieldLabel>
                    <Select
                      items={statuses}
                      name="status"
                      onValueChange={(value) => {
                        if (
                          value === "todo" ||
                          value === "in_progress" ||
                          value === "done"
                        )
                          updateField("status", value);
                      }}
                      value={form.status}
                    >
                      <SelectTrigger id="todo-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {statuses.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="todo-priority">Priority</FieldLabel>
                    <Select
                      items={priorities}
                      name="priority"
                      onValueChange={(value) => {
                        if (
                          value === "low" ||
                          value === "medium" ||
                          value === "high"
                        )
                          updateField("priority", value);
                      }}
                      value={form.priority}
                    >
                      <SelectTrigger id="todo-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {priorities.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="todo-due-date">Due Date</FieldLabel>
                  <Input
                    id="todo-due-date"
                    name="dueDate"
                    onChange={(event) =>
                      updateField("dueDate", event.target.value || null)
                    }
                    type="date"
                    value={form.dueDate ?? ""}
                  />
                  <FieldDescription>Optional deadline.</FieldDescription>
                </Field>
              </Fieldset>
            </SheetPanel>
            <SheetFooter>
              {formError && (
                <p className="w-full text-sm text-destructive" role="alert">
                  {formError}
                </p>
              )}
              <Button
                disabled={isMutating}
                onClick={() => setSheetOpen(false)}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                loading={createTodo.isPending || updateTodo.isPending}
                type="submit"
              >
                {editing ? "Save Changes" : "Create Todo"}
              </Button>
            </SheetFooter>
          </Form>
        </SheetPopup>
      </Sheet>

      <AlertDialog
        open={pendingDeleteIds.length > 0}
        onOpenChange={(open) => {
          if (!open && !bulkLoading) setPendingDeleteIds([]);
        }}
      >
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {pendingDeleteIds.length === 1 ? "todo" : "todos"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete {pendingDeleteIds.length}{" "}
              {pendingDeleteIds.length === 1 ? "task" : "tasks"}? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose
              render={<Button disabled={bulkLoading} variant="outline" />}
            >
              Cancel
            </AlertDialogClose>
            <Button
              disabled={bulkLoading}
              loading={bulkLoading}
              onClick={() => void confirmDelete()}
              variant="destructive"
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
