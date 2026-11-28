import { z } from "zod";

import { todoListScopeSchema } from "./application/todo-list-scope";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "./domain/todo.constants";
import {
  TODO_PRIORITY_VALUES,
  TODO_STATUS_VALUES,
} from "./domain/todo-enum-values";
import { TODO_LIST_PRIORITY_BAND_VALUES } from "./domain/todo-list-priority-band";

export const todoStatusSchema = z.enum(TODO_STATUS_VALUES);

export const todoPrioritySchema = z.enum(TODO_PRIORITY_VALUES);

export const todoIdSchema = z.object({
  id: z.uuid(),
});

export const createTodoSchema = z.object({
  title: z.string().trim().min(1).max(160),

  description: z.string().trim().max(2000).nullable().optional(),

  status: todoStatusSchema.default("todo"),

  priority: todoPrioritySchema.default("medium"),

  dueDate: z.iso.date().nullable().optional(),
});

/** Partial update without create defaults (those would overwrite omitted fields on parse). */
export const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    status: todoStatusSchema.optional(),
    priority: todoPrioritySchema.optional(),
    dueDate: z.iso.date().nullable().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided",
  });

export const updateTodoInputSchema = z.object({
  id: z.uuid(),
  data: updateTodoSchema,
});

export const listTodoSortBySchema = z.enum([
  "archivedAt",
  "createdAt",
  "dueDate",
  "priority",
  "status",
  "title",
]);

export const listTodoScopeSchema = z.enum([
  todoListScopeSchema.active,
  todoListScopeSchema.archived,
]);

export const listTodoSortOrderSchema = z.enum(["asc", "desc"]);

export const listTodoLimitSchema = z
  .number()
  .int()
  .refine(
    (value): value is (typeof PAGE_SIZE_OPTIONS)[number] =>
      (PAGE_SIZE_OPTIONS as readonly number[]).includes(value),
    { message: `limit must be one of: ${PAGE_SIZE_OPTIONS.join(", ")}` },
  )
  .default(DEFAULT_PAGE_SIZE);

export const todoStatsSchema = z.object({});

const listDueRangeRefine = (
  data: {
    dueFrom?: string;
    dueTo?: string;
  },
  ctx: z.RefinementCtx,
) => {
  const hasFrom = data.dueFrom !== undefined;
  const hasTo = data.dueTo !== undefined;
  if (hasFrom !== hasTo) {
    ctx.addIssue({
      code: "custom",
      message: "dueFrom and dueTo must both be set",
    });
    return;
  }
  const { dueFrom, dueTo } = data;
  if (hasFrom && hasTo && dueFrom && dueTo && dueFrom > dueTo) {
    ctx.addIssue({
      code: "custom",
      message: "dueFrom must be ≤ dueTo",
    });
  }
};

/** Client / URL list params — scope is never accepted from the client. */
export const listTodoQuerySchema = z
  .object({
    page: z.number().int().min(1).max(100000).default(1),

    limit: listTodoLimitSchema,

    search: z.string().trim().max(200).optional(),

    status: todoStatusSchema.optional(),

    priority: todoPrioritySchema.optional(),

    dueFrom: z.iso.date().optional(),

    dueTo: z.iso.date().optional(),

    overdue: z.coerce.boolean().optional(),

    priorityBand: z.enum(TODO_LIST_PRIORITY_BAND_VALUES).optional(),

    sortBy: listTodoSortBySchema.default("createdAt"),

    sortOrder: listTodoSortOrderSchema.default("desc"),
  })
  .superRefine(listDueRangeRefine);

export type ListTodoQuery = z.infer<typeof listTodoQuerySchema>;

/** Internal list input — scope is always set on the server or store, never from URL. */
export type ListTodoInput = ListTodoQuery & {
  scope: z.infer<typeof listTodoScopeSchema>;
};

export function withListScope(
  query: ListTodoQuery,
  scope: z.infer<typeof listTodoScopeSchema>,
): ListTodoInput {
  return { ...query, scope };
}

export type TodoStatus = z.infer<typeof todoStatusSchema>;
export type TodoPriority = z.infer<typeof todoPrioritySchema>;
export type CreateTodoInput = z.input<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoInputSchema>;
export type ListTodoScope = z.infer<typeof listTodoScopeSchema>;
export type ListTodoSortBy = z.infer<typeof listTodoSortBySchema>;
export type ListTodoSortOrder = z.infer<typeof listTodoSortOrderSchema>;
