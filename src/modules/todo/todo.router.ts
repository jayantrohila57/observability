import { getLogger } from "@orpc/pino";
import { ORPCError } from "@orpc/server";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { publicProcedure } from "@/orpc/procedures";

import {
  createTodoSchema,
  listTodoSchema,
  todoIdSchema,
  updateTodoInputSchema,
} from "./todo.schema";

export const todoRouter = {
  list: publicProcedure
    .input(listTodoSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const db = getDb();

      const search = input.search?.trim();

      const where = and(
        input.status ? eq(todos.status, input.status) : undefined,

        input.priority ? eq(todos.priority, input.priority) : undefined,

        search
          ? or(
              ilike(todos.title, `%${search}%`),
              ilike(todos.description, `%${search}%`),
            )
          : undefined,
      );

      const offset = (input.page - 1) * input.limit;

      const startedAt = performance.now();

      const [items, totalRows] = await Promise.all([
        db
          .select()
          .from(todos)
          .where(where)
          .orderBy(desc(todos.createdAt), desc(todos.id))
          .limit(input.limit)
          .offset(offset),

        db.select({ total: count() }).from(todos).where(where),
      ]);

      const total = totalRows[0]?.total ?? 0;

      log?.debug(
        {
          event: "todo.list",
          page: input.page,
          limit: input.limit,
          returnedCount: items.length,
          total,
          hasSearch: Boolean(search),
          statusFilter: input.status ?? null,
          priorityFilter: input.priority ?? null,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Todos queried",
      );

      return {
        items,
        total,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  get: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);

      const [todo] = await getDb()
        .select()
        .from(todos)
        .where(eq(todos.id, input.id))
        .limit(1);

      if (!todo) {
        throw new ORPCError("NOT_FOUND", {
          message: "Todo not found",
        });
      }

      log?.debug(
        {
          event: "todo.fetched",
          todoId: todo.id,
        },
        "Todo fetched",
      );

      return todo;
    }),

  create: publicProcedure
    .input(createTodoSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);

      const [todo] = await getDb()
        .insert(todos)
        .values({
          title: input.title,
          description: input.description ?? null,
          status: input.status,
          priority: input.priority,
          dueDate: input.dueDate ?? null,
        })
        .returning();

      if (!todo) {
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "Unable to create todo",
        });
      }

      log?.info(
        {
          event: "todo.created",
          todoId: todo.id,
          status: todo.status,
          priority: todo.priority,
          hasDueDate: todo.dueDate !== null,
        },
        "Todo created successfully",
      );

      return todo;
    }),

  update: publicProcedure
    .input(updateTodoInputSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);

      const [todo] = await getDb()
        .update(todos)
        .set({
          ...input.data,
          updatedAt: new Date(),
        })
        .where(eq(todos.id, input.id))
        .returning();

      if (!todo) {
        throw new ORPCError("NOT_FOUND", {
          message: "Todo not found",
        });
      }

      log?.info(
        {
          event: "todo.updated",
          todoId: todo.id,
          changedFields: Object.keys(input.data),
          status: todo.status,
          priority: todo.priority,
        },
        "Todo updated successfully",
      );

      return todo;
    }),

  delete: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);

      const [deleted] = await getDb()
        .delete(todos)
        .where(eq(todos.id, input.id))
        .returning({
          id: todos.id,
        });

      if (!deleted) {
        throw new ORPCError("NOT_FOUND", {
          message: "Todo not found",
        });
      }

      log?.info(
        {
          event: "todo.deleted",
          todoId: deleted.id,
        },
        "Todo deleted successfully",
      );

      return {
        success: true,
        id: deleted.id,
      };
    }),
};
