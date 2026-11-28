import { z } from "zod";

import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "./domain/todo.constants";

export const todoStatusSchema = z.enum(["todo", "in_progress", "done"]);

export const todoPrioritySchema = z.enum(["low", "medium", "high"]);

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
  "createdAt",
  "dueDate",
  "priority",
  "status",
  "title",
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

export const listTodoSchema = z
  .object({
    page: z.number().int().min(1).max(100000).default(1),

    limit: listTodoLimitSchema,

    search: z.string().trim().max(200).optional(),

    status: todoStatusSchema.optional(),

    priority: todoPrioritySchema.optional(),

    dueFrom: z.iso.date().optional(),

    dueTo: z.iso.date().optional(),

    sortBy: listTodoSortBySchema.default("createdAt"),

    sortOrder: listTodoSortOrderSchema.default("desc"),
  })
  .refine(
    (data) => {
      const hasFrom = data.dueFrom !== undefined;
      const hasTo = data.dueTo !== undefined;
      if (hasFrom !== hasTo) {
        return false;
      }
      const { dueFrom, dueTo } = data;
      if (hasFrom && hasTo && dueFrom && dueTo && dueFrom > dueTo) {
        return false;
      }
      return true;
    },
    { message: "dueFrom and dueTo must both be set and dueFrom ≤ dueTo" },
  );

export type TodoStatus = z.infer<typeof todoStatusSchema>;
export type TodoPriority = z.infer<typeof todoPrioritySchema>;
export type CreateTodoInput = z.input<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoInputSchema>;
export type ListTodoInput = z.infer<typeof listTodoSchema>;
export type ListTodoSortBy = z.infer<typeof listTodoSortBySchema>;
export type ListTodoSortOrder = z.infer<typeof listTodoSortOrderSchema>;
