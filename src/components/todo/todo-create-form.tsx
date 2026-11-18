"use client";

import { type FormEvent, useState } from "react";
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

export type TodoStatus = "todo" | "in_progress" | "done";
export type TodoPriority = "low" | "medium" | "high";

export type TodoInput = {
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate: string | null;
};

export type Todo = TodoInput & { id: string };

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

export function TodoForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initial: Todo | null = {
    id: "1",
    title: "Test Todo",
    description: "This is a test todo",
    status: "todo",
    priority: "medium",
    dueDate: "2026-11-18",
  };
  const onSave = async (input: TodoInput) => {
    console.log("Todo saved", input);
  };
  const onCancel = () => {
    console.log("Todo cancelled");
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    const rawStatus = data.get("status");
    const rawPriority = data.get("priority");
    const dueDate = String(data.get("dueDate") ?? "");

    if (!title) {
      setError("A title is required.");
      return;
    }

    const input: TodoInput = {
      title,
      description: description || null,
      status:
        rawStatus === "done" || rawStatus === "in_progress"
          ? rawStatus
          : "todo",
      priority:
        rawPriority === "low" || rawPriority === "high"
          ? rawPriority
          : "medium",
      dueDate: dueDate || null,
    };

    setLoading(true);
    setError(null);

    try {
      await onSave(input);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save todo.");
    } finally {
      setLoading(false);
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
          <Fieldset className="flex w-full flex-col gap-6">
            <FieldsetLegend>Task Details</FieldsetLegend>

            <Field>
              <FieldLabel htmlFor="todo-title">Title</FieldLabel>
              <Input
                autoFocus
                defaultValue={initial?.title ?? ""}
                id="todo-title"
                maxLength={160}
                name="title"
                placeholder="What needs to be done?"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="todo-description">Description</FieldLabel>
              <Textarea
                defaultValue={initial?.description ?? ""}
                id="todo-description"
                maxLength={2000}
                name="description"
                placeholder="Add optional details..."
                rows={4}
              />
              <FieldDescription>Optional task details.</FieldDescription>
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="todo-status">Status</FieldLabel>
                <Select
                  defaultValue={initial?.status ?? "todo"}
                  items={statuses}
                  name="status"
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
                  defaultValue={initial?.priority ?? "medium"}
                  items={priorities}
                  name="priority"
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
                defaultValue={initial?.dueDate ?? ""}
                id="todo-due-date"
                name="dueDate"
                type="date"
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
