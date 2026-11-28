"use client";

import {
  AlignLeftIcon,
  CalendarIcon,
  CircleAlertIcon,
  ClipboardListIcon,
  FlagIcon,
  ListTodoIcon,
  PlusIcon,
  SaveIcon,
  TextIcon,
  XIcon,
} from "lucide-react";
import type { FormEvent } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { Fieldset, FieldsetLegend } from "@/components/ui/fieldset";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup } from "@/components/ui/select";
import { SheetFooter, SheetPanel } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

import { TODO_PRIORITIES, TODO_STATUSES } from "../domain/todo.constants";
import type { TodoPriority, TodoStatus } from "../domain/todo.types";
import {
  displayDueDate,
  formatIsoDueDate,
  isoDateFromCalendarSelection,
  parseIsoDueDate,
} from "../domain/todo-dates";
import { isTodoPriority, isTodoStatus } from "../domain/todo-enums";
import { useTodoStore } from "../state/use-todo-store";
import { TodoFieldLabel } from "./components/todo-field-label";
import { TodoPriorityIcon, TodoStatusIcon } from "./components/todo-icons";
import { TodoSelectTriggerValue } from "./components/todo-select-trigger-value";
import {
  TodoPrioritySelectRow,
  TodoStatusSelectRow,
} from "./components/todo-workflow-select-rows";

export function TodoForm() {
  const formValues = useTodoStore((state) => state.formValues);
  const formFieldErrors = useTodoStore((state) => state.formFieldErrors);
  const formError = useTodoStore((state) => state.formError);
  const formSaving = useTodoStore((state) => state.formSaving);
  const editing = useTodoStore((state) => state.editing);
  const updateFormField = useTodoStore((state) => state.updateFormField);
  const submitForm = useTodoStore((state) => state.submitForm);
  const closeEditor = useTodoStore((state) => state.closeEditor);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitForm();
  };

  const status = formValues.status as TodoStatus;
  const priority = formValues.priority as TodoPriority;

  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <SheetPanel>
        <Fieldset className="flex w-full flex-col gap-6" disabled={formSaving}>
          <FieldsetLegend className="inline-flex items-center gap-2">
            <ClipboardListIcon
              aria-hidden="true"
              className="size-4 shrink-0 opacity-80"
            />
            Task details
          </FieldsetLegend>

          <Field invalid={Boolean(formFieldErrors.title)} name="title">
            <TodoFieldLabel icon={TextIcon}>Title</TodoFieldLabel>
            <FieldControl
              render={(fieldProps) => (
                <Input
                  {...fieldProps}
                  autoFocus
                  maxLength={160}
                  onChange={(event) =>
                    updateFormField("title", event.target.value)
                  }
                  placeholder="What needs to be done?"
                  required
                  value={formValues.title}
                />
              )}
            />
            <FieldDescription>Required. Up to 160 characters.</FieldDescription>
            {formFieldErrors.title ? (
              <FieldError className="inline-flex items-center gap-1.5">
                <CircleAlertIcon aria-hidden className="size-3.5 shrink-0" />
                {formFieldErrors.title}
              </FieldError>
            ) : null}
          </Field>

          <Field
            invalid={Boolean(formFieldErrors.description)}
            name="description"
          >
            <TodoFieldLabel icon={AlignLeftIcon}>Description</TodoFieldLabel>
            <Textarea
              maxLength={2000}
              name="description"
              onChange={(event) =>
                updateFormField("description", event.target.value)
              }
              placeholder="Add optional details..."
              rows={4}
              value={formValues.description ?? ""}
            />
            <FieldDescription>
              Optional task details. Up to 2000 characters.
            </FieldDescription>
            {formFieldErrors.description ? (
              <FieldError className="inline-flex items-center gap-1.5">
                <CircleAlertIcon aria-hidden className="size-3.5 shrink-0" />
                {formFieldErrors.description}
              </FieldError>
            ) : null}
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field name="status">
              <TodoFieldLabel icon={ListTodoIcon}>Status</TodoFieldLabel>
              <Select
                items={TODO_STATUSES}
                name="status"
                onValueChange={(value) => {
                  if (value && isTodoStatus(value)) {
                    updateFormField("status", value);
                  }
                }}
                value={formValues.status}
              >
                <TodoSelectTriggerValue
                  leading={<TodoStatusIcon status={status} />}
                />
                <SelectPopup
                  alignItemWithTrigger={false}
                  className="min-w-[17.5rem]"
                >
                  {TODO_STATUSES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      <TodoStatusSelectRow
                        selected={formValues.status === item.value}
                        status={item.value}
                      />
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>

            <Field name="priority">
              <TodoFieldLabel icon={FlagIcon}>Priority</TodoFieldLabel>
              <Select
                items={TODO_PRIORITIES}
                name="priority"
                onValueChange={(value) => {
                  if (value && isTodoPriority(value)) {
                    updateFormField("priority", value);
                  }
                }}
                value={formValues.priority}
              >
                <TodoSelectTriggerValue
                  leading={<TodoPriorityIcon priority={priority} />}
                />
                <SelectPopup
                  alignItemWithTrigger={false}
                  className="min-w-[17.5rem]"
                >
                  {TODO_PRIORITIES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      <TodoPrioritySelectRow
                        priority={item.value}
                        selected={formValues.priority === item.value}
                      />
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>

          <Field name="dueDate">
            <TodoFieldLabel icon={CalendarIcon}>Due date</TodoFieldLabel>
            <FieldControl
              render={(fieldProps) => (
                <DatePicker
                  {...fieldProps}
                  disabled={formSaving}
                  formatValue={(date) => displayDueDate(formatIsoDueDate(date))}
                  onChange={(date) =>
                    updateFormField(
                      "dueDate",
                      date ? isoDateFromCalendarSelection(date) : null,
                    )
                  }
                  placeholder="Pick a date"
                  value={
                    formValues.dueDate
                      ? parseIsoDueDate(formValues.dueDate)
                      : undefined
                  }
                />
              )}
            />
            <FieldDescription>Optional deadline.</FieldDescription>
          </Field>
        </Fieldset>
      </SheetPanel>

      <SheetFooter className="flex-col items-stretch gap-3 sm:flex-col">
        {formError ? (
          <Alert className="w-full" variant="error">
            <CircleAlertIcon />
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            disabled={formSaving}
            onClick={closeEditor}
            type="button"
            variant="outline"
          >
            <XIcon className="size-4" aria-hidden="true" />
            Cancel
          </Button>
          <Button loading={formSaving} type="submit">
            {editing ? (
              <>
                <SaveIcon className="size-4" aria-hidden="true" />
                Save changes
              </>
            ) : (
              <>
                <PlusIcon className="size-4" aria-hidden="true" />
                Create todo
              </>
            )}
          </Button>
        </div>
      </SheetFooter>
    </Form>
  );
}
