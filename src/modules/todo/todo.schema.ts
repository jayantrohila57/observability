import { z } from "zod";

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

export const updateTodoSchema = createTodoSchema
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided",
  });

export const updateTodoInputSchema = z.object({
  id: z.uuid(),
  data: updateTodoSchema,
});

export const listTodoSchema = z.object({
  page: z.number().int().min(1).max(100000).default(1),

  limit: z.number().int().min(1).max(100).default(20),

  search: z.string().trim().max(200).optional(),

  status: todoStatusSchema.optional(),

  priority: todoPrioritySchema.optional(),
});

export type TodoStatus = z.infer<typeof todoStatusSchema>;
export type TodoPriority = z.infer<typeof todoPrioritySchema>;
export type CreateTodoInput = z.input<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoInputSchema>;
export type ListTodoInput = z.input<typeof listTodoSchema>;
