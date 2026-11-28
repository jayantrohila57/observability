import { getLogger } from "@orpc/pino";
import { ORPCError } from "@orpc/server";
import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { publicProcedure } from "@/orpc/procedures";

import {
  archiveTodoById,
  permanentDeleteArchivedTodoById,
  restoreTodoById,
} from "./application/archive-todo";
import { getTodoStatsSnapshot } from "./application/get-todo-stats-trends";
import { listTodos } from "./application/list-todos";
import { todoListScopeSchema } from "./application/todo-list-scope";
import {
  createTodoSchema,
  listTodoQuerySchema,
  todoIdSchema,
  todoStatsSchema,
  updateTodoInputSchema,
  withListScope,
} from "./todo.schema";

export const todoRouter = {
  list: publicProcedure
    .input(listTodoQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const search = input.search?.trim();
      const startedAt = performance.now();
      const listInput = withListScope(input, todoListScopeSchema.active);

      const result = await listTodos(listInput);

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
          scope: todoListScopeSchema.active,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Active todos queried",
      );

      return result;
    }),

  listArchived: publicProcedure
    .input(listTodoQuerySchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const search = input.search?.trim();
      const startedAt = performance.now();
      const listInput = withListScope(input, todoListScopeSchema.archived);

      const result = await listTodos(listInput);

      log?.debug(
        {
          event: "todo.list_archived",
          page: input.page,
          limit: input.limit,
          returnedCount: result.items.length,
          total: result.total,
          hasSearch: Boolean(search),
          statusFilter: input.status ?? null,
          priorityFilter: input.priority ?? null,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
          scope: todoListScopeSchema.archived,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Archived todos queried",
      );

      return result;
    }),

  stats: publicProcedure.input(todoStatsSchema).handler(async ({ context }) => {
    const log = getLogger(context);
    const startedAt = performance.now();
    const snapshot = await getTodoStatsSnapshot(todoListScopeSchema.active);

    log?.debug(
      {
        event: "todo.stats",
        scope: todoListScopeSchema.active,
        ...snapshot.counts,
        durationMs: Math.round(performance.now() - startedAt),
      },
      "Todo stats queried",
    );

    return snapshot;
  }),

  statsArchived: publicProcedure
    .input(todoStatsSchema)
    .handler(async ({ context }) => {
      const log = getLogger(context);
      const startedAt = performance.now();
      const snapshot = await getTodoStatsSnapshot(todoListScopeSchema.archived);

      log?.debug(
        {
          event: "todo.stats_archived",
          scope: todoListScopeSchema.archived,
          ...snapshot.counts,
          durationMs: Math.round(performance.now() - startedAt),
        },
        "Archived todo stats queried",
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
          archived: todo.archivedAt !== null,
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
        .where(and(eq(todos.id, input.id), isNull(todos.archivedAt)))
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

  archive: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const archived = await archiveTodoById(input.id);

      if (!archived) {
        throw new ORPCError("NOT_FOUND", {
          message: "Active todo not found",
        });
      }

      log?.info(
        {
          event: "todo.archived",
          todoId: archived.id,
          status: archived.status,
          priority: archived.priority,
        },
        "Todo archived",
      );

      return archived;
    }),

  restore: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const restored = await restoreTodoById(input.id);

      if (!restored) {
        throw new ORPCError("NOT_FOUND", {
          message: "Archived todo not found",
        });
      }

      log?.info(
        {
          event: "todo.restored",
          todoId: restored.id,
          status: restored.status,
        },
        "Todo restored",
      );

      return restored;
    }),

  permanentDelete: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const deleted = await permanentDeleteArchivedTodoById(input.id);

      if (!deleted) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Only archived todos can be permanently deleted",
        });
      }

      log?.info(
        {
          event: "todo.permanently_deleted",
          todoId: deleted.id,
        },
        "Todo permanently deleted",
      );

      return {
        success: true,
        id: deleted.id,
      };
    }),
};
