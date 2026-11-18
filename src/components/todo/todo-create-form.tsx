"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Fieldset, FieldsetLegend } from "@/components/ui/fieldset";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { orpc } from "@/orpc/client";

export type TodoStatus = "todo" | "in_progress" | "done";
export type TodoPriority = "low" | "medium" | "high";

export type TodoInput = {
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate: string | null;
};

export type Todo = TodoInput & {
  id: string;
};

type TodoFormProps = {
  initial?: Todo | null;
  onCancel?: () => void;
  onSuccess?: () => void;
};

const statuses = [
  { label: "To do", value: "todo" },
  { label: "In progress", value: "in_progress" },
  { label: "Done", value: "done" },
];

const priorities = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

const emptyTodo: TodoInput = {
  title: "",
  description: null,
  status: "todo",
  priority: "medium",
  dueDate: null,
};

function getInitialValues(initial?: Todo | null): TodoInput {
  if (!initial) {
    return { ...emptyTodo };
  }

  return {
    title: initial.title,
    description: initial.description,
    status: initial.status,
    priority: initial.priority,
    dueDate: initial.dueDate,
  };
}

export function TodoForm({
  initial = null,
  onCancel,
  onSuccess,
}: TodoFormProps) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState<TodoInput>(() => getInitialValues(initial));

  const [error, setError] = useState<string | null>(null);

  const initialId = useRef(initial?.id ?? null);

  const createTodo = useMutation(orpc.todo.create.mutationOptions());

  const updateTodo = useMutation(orpc.todo.update.mutationOptions());

  const loading = createTodo.isPending || updateTodo.isPending;

  useEffect(() => {
    const nextId = initial?.id ?? null;

    if (initialId.current === nextId) {
      return;
    }

    initialId.current = nextId;
    setForm(getInitialValues(initial));
    setError(null);
  }, [initial]);

  const updateField = <K extends keyof TodoInput>(
    field: K,
    value: TodoInput[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (error) {
      setError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    const input: TodoInput = {
      title: form.title.trim(),
      description: form.description?.trim() || null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || null,
    };

    if (!input.title) {
      setError("A title is required.");
      return;
    }

    if (input.title.length > 160) {
      setError("Title cannot exceed 160 characters.");
      return;
    }

    if (input.description && input.description.length > 2000) {
      setError("Description cannot exceed 2000 characters.");
      return;
    }

    setError(null);

    try {
      if (initial) {
        await updateTodo.mutateAsync({
          id: initial.id,
          data: input,
        });
      } else {
        await createTodo.mutateAsync(input);
      }

      await queryClient.invalidateQueries({
        queryKey: orpc.todo.list.key(),
      });

      if (!initial) {
        setForm(getInitialValues(null));
      }

      onSuccess?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save todo.");
    }
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>{initial ? "Edit Todo" : "Create Todo"}</SheetTitle>

        <SheetDescription>
          {initial
            ? "Update the task details."
            : "Add a new task to your list."}
        </SheetDescription>
      </SheetHeader>

      <Form className="contents" onSubmit={handleSubmit}>
        <SheetPanel>
          <Fieldset className="flex w-full flex-col gap-6" disabled={loading}>
            <FieldsetLegend>Task Details</FieldsetLegend>

            <Field>
              <FieldLabel htmlFor="todo-title">Title</FieldLabel>

              <Input
                autoFocus
                id="todo-title"
                maxLength={160}
                name="title"
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="What needs to be done?"
                required
                value={form.title}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="todo-description">Description</FieldLabel>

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
                    ) {
                      updateField("status", value);
                    }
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
                    ) {
                      updateField("priority", value);
                    }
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
          {error && (
            <p className="w-full text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <Button
            disabled={loading}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>

          <Button loading={loading} type="submit">
            {initial ? "Save Changes" : "Create Todo"}
          </Button>
        </SheetFooter>
      </Form>
    </>
  );
}
