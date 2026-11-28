import { getLogger } from "@orpc/pino";
import { ORPCError } from "@orpc/server";
import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { todos } from "@/db/schema";
import { recordTodoActivity } from "@/modules/activity/application/record-todo-activity";
import { buildTodoActivityChanges } from "@/modules/activity/domain/build-todo-activity-changes";
import { publicProcedure } from "@/orpc/procedures";

import {
  archiveTodoById,
  restoreTodoById,
  softDeleteArchivedTodoById,
} from "./application/archive-todo";
import { getTodoStatsSnapshot } from "./application/get-todo-stats-trends";
import { listTodoVersions } from "./application/list-todo-versions";
import { listTodos } from "./application/list-todos";
import { saveTodoVersion } from "./application/save-todo-version";
import {
  todoListScopeSchema,
  todoNotDeletedWhere,
} from "./application/todo-list-scope";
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

  listVersions: publicProcedure
    .input(todoIdSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);
      const versions = await listTodoVersions(input.id);

      log?.debug(
        {
          event: "todo.versions_listed",
          todoId: input.id,
          count: versions.length,
        },
        "Todo versions listed",
      );

      return versions;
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

      await saveTodoVersion(todo);

      await recordTodoActivity({
        kind: "created",
        todoId: todo.id,
        todoTitle: todo.title,
        todoVersion: todo.version,
        detail: {
          version: todo.version,
          status: todo.status,
          priority: todo.priority,
        },
      });

      return todo;
    }),

  update: publicProcedure
    .input(updateTodoInputSchema)
    .handler(async ({ input, context }) => {
      const log = getLogger(context);

      const db = getDb();
      const [before] = await db
        .select({
          title: todos.title,
          description: todos.description,
          status: todos.status,
          priority: todos.priority,
          dueDate: todos.dueDate,
          version: todos.version,
        })
        .from(todos)
        .where(
          and(
            eq(todos.id, input.id),
            isNull(todos.archivedAt),
            todoNotDeletedWhere(),
          ),
        )
        .limit(1);

      if (!before) {
        throw new ORPCError("NOT_FOUND", {
          message: "Todo not found",
        });
      }

      const changes = buildTodoActivityChanges(before, input.data);
      if (changes.length === 0) {
        const [current] = await db
          .select()
          .from(todos)
          .where(
            and(
              eq(todos.id, input.id),
              isNull(todos.archivedAt),
              todoNotDeletedWhere(),
            ),
          )
          .limit(1);

        if (!current) {
          throw new ORPCError("NOT_FOUND", {
            message: "Todo not found",
          });
        }

        return current;
      }

      const nextVersion = before.version + 1;

      const [todo] = await db
        .update(todos)
        .set({
          ...input.data,
          version: nextVersion,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(todos.id, input.id),
            isNull(todos.archivedAt),
            todoNotDeletedWhere(),
          ),
        )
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
          version: todo.version,
        },
        "Todo updated successfully",
      );

      await saveTodoVersion(todo);

      await recordTodoActivity({
        kind: "updated",
        todoId: todo.id,
        todoTitle: todo.title,
        todoVersion: todo.version,
        detail: {
          changes,
          fromVersion: before.version,
          toVersion: todo.version,
        },
      });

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
      const deleted = await softDeleteArchivedTodoById(input.id);

      if (!deleted) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Only archived todos can be deleted",
        });
      }

      log?.info(
        {
          event: "todo.soft_deleted",
          todoId: deleted.id,
        },
        "Todo soft-deleted",
      );

      return {
        success: true,
        id: deleted.id,
      };
    }),
};
