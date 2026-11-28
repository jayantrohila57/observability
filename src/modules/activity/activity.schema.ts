import { z } from "zod";

import { PAGE_SIZE_OPTIONS } from "../todo/domain/todo.constants";
import { todoPrioritySchema, todoStatusSchema } from "../todo/todo.schema";

export const todoActivityKindSchema = z.enum([
  "created",
  "updated",
  "archived",
  "restored",
  "deleted",
]);

const activityRangeRefine = (
  data: { occurredFrom?: string; occurredTo?: string },
  ctx: z.RefinementCtx,
) => {
  const hasFrom = data.occurredFrom !== undefined;
  const hasTo = data.occurredTo !== undefined;
  if (hasFrom !== hasTo) {
    ctx.addIssue({
      code: "custom",
      message: "occurredFrom and occurredTo must both be set",
    });
    return;
  }
  const { occurredFrom, occurredTo } = data;
  if (
    hasFrom &&
    hasTo &&
    occurredFrom &&
    occurredTo &&
    occurredFrom > occurredTo
  ) {
    ctx.addIssue({
      code: "custom",
      message: "occurredFrom must be ≤ occurredTo",
    });
  }
};

export const listActivityQuerySchema = z
  .object({
    todoId: z.uuid().optional(),
    search: z.string().trim().max(160).optional(),
    kind: todoActivityKindSchema.optional(),
    status: todoStatusSchema.optional(),
    priority: todoPrioritySchema.optional(),
    page: z.number().int().min(1).max(100000).default(1),
    limit: z
      .number()
      .int()
      .refine(
        (value): value is (typeof PAGE_SIZE_OPTIONS)[number] =>
          (PAGE_SIZE_OPTIONS as readonly number[]).includes(value),
        { message: `limit must be one of: ${PAGE_SIZE_OPTIONS.join(", ")}` },
      )
      .default(20),
    occurredFrom: z.iso.date().optional(),
    occurredTo: z.iso.date().optional(),
  })
  .superRefine(activityRangeRefine);

export type ListActivityInput = z.infer<typeof listActivityQuerySchema>;

/** Defined separately — Zod v4 does not allow `.omit()` on schemas with refinements. */
export const activityStatsQuerySchema = z
  .object({
    todoId: z.uuid().optional(),
    search: z.string().trim().max(160).optional(),
    kind: todoActivityKindSchema.optional(),
    status: todoStatusSchema.optional(),
    priority: todoPrioritySchema.optional(),
    occurredFrom: z.iso.date().optional(),
    occurredTo: z.iso.date().optional(),
  })
  .superRefine(activityRangeRefine);

export type ActivityStatsQueryInput = z.infer<typeof activityStatsQuerySchema>;
