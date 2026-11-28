import { EMPTY_TODO_FORM } from "./todo.constants";
import type { Todo, TodoFormValues } from "./todo.types";

export function todoToFormValues(todo: Todo): TodoFormValues {
  return {
    title: todo.title,
    description: todo.description,
    status: todo.status,
    priority: todo.priority,
    dueDate: todo.dueDate,
  };
}

export function emptyTodoFormValues(): TodoFormValues {
  return { ...EMPTY_TODO_FORM };
}
