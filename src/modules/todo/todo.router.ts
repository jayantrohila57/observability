import { getLogger } from "@orpc/pino";
import { ORPCError } from "@orpc/server";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { publicProcedure } from "@/orpc/procedures";

import { getTodoStatsSnapshot } from "./application/get-todo-stats-trends";
import { listTodos } from "./application/list-todos";
import {
  createTodoSchema,
  listTodoSchema,
  todoIdSchema,
  todoStatsSchema,
  updateTodoInputSchema,
} from "./todo.schema";

export const todoRouter = {
  list: publicProcedure
    .input(listTodoSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const search = input.search?.trim();
      const startedAt = performance.now();

      const result = await listTodos(input);

      log?.debug(
        {
          event: "todo.list",
          page: input.page,
          limit: input.limit,
          returnedCount: result.items.length,
          total: result.total,
          hasSearch: Boolean(search),
          statusFilter: input.status ?? null,
          priorityFilter: input.priority ?? null,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Todos queried",
      );

      return result;
    }),

  stats: publicProcedure.input(todoStatsSchema).handler(async ({ context }) => {
    const log = getLogger(context);
    const startedAt = performance.now();
    const snapshot = await getTodoStatsSnapshot();

    log?.debug(
      {
        event: "todo.stats",
        ...snapshot.counts,
        durationMs: Math.round(performance.now() - startedAt),
      },
      "Todo stats queried",
    );

    return snapshot;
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
