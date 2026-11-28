import type { TodoFormValues } from "./todo.types";

export type TodoFormFieldErrors = Partial<
  Record<"title" | "description", string>
>;

export function normalizeTodoFormValues(
  values: TodoFormValues,
): TodoFormValues {
  return {
    title: values.title.trim(),
    description: values.description?.trim() || null,
    status: values.status,
    priority: values.priority,
    dueDate: values.dueDate || null,
  };
}

export function validateTodoFormFields(
  values: TodoFormValues,
): TodoFormFieldErrors {
  const normalized = normalizeTodoFormValues(values);
  const errors: TodoFormFieldErrors = {};

  if (!normalized.title) {
    errors.title = "A title is required.";
  } else if (normalized.title.length > 160) {
    errors.title = "Title cannot exceed 160 characters.";
  }

  if (normalized.description && normalized.description.length > 2000) {
    errors.description = "Description cannot exceed 2000 characters.";
  }

  return errors;
}

export function validateTodoFormValues(values: TodoFormValues): string | null {
  const fieldErrors = validateTodoFormFields(values);
  const first = Object.values(fieldErrors)[0];
  return first ?? null;
}
