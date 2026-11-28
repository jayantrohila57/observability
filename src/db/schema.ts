import {
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import {
  TODO_PRIORITY_VALUES,
  TODO_STATUS_VALUES,
} from "@/modules/todo/domain/todo-enum-values";

export const todoStatus = pgEnum("todo_status", [...TODO_STATUS_VALUES]);

export const todoPriority = pgEnum("todo_priority", [...TODO_PRIORITY_VALUES]);

export const todos = pgTable("todos", {
  id: uuid("id").defaultRandom().primaryKey(),

  title: text("title").notNull(),
  description: text("description"),

  status: todoStatus("status").default("todo").notNull(),
  priority: todoPriority("priority").default("medium").notNull(),
  dueDate: date("due_date", { mode: "string" }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),

  archivedAt: timestamp("archived_at", {
    withTimezone: true,
  }),

  deletedAt: timestamp("deleted_at", {
    withTimezone: true,
  }),

  /** Increments on each content update (not archive/restore). */
  version: integer("version").default(1).notNull(),
});

export const todoActivityKind = pgEnum("todo_activity_kind", [
  "created",
  "updated",
  "archived",
  "restored",
  "deleted",
]);

export const todoActivityEvents = pgTable(
  "todo_activity_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kind: todoActivityKind("kind").notNull(),
    todoId: uuid("todo_id").notNull(),
    todoTitle: text("todo_title").notNull(),
    todoVersion: integer("todo_version"),
    detail: jsonb("detail").$type<Record<string, unknown> | null>(),
    occurredAt: timestamp("occurred_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("todo_activity_events_occurred_at_idx").on(table.occurredAt),
    index("todo_activity_events_todo_id_idx").on(table.todoId),
  ],
);

export const todoVersions = pgTable(
  "todo_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    todoId: uuid("todo_id").notNull(),
    version: integer("version").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    status: todoStatus("status").notNull(),
    priority: todoPriority("priority").notNull(),
    dueDate: date("due_date", { mode: "string" }),
    recordedAt: timestamp("recorded_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("todo_versions_todo_id_idx").on(table.todoId),
    uniqueIndex("todo_versions_todo_id_version_uidx").on(
      table.todoId,
      table.version,
    ),
  ],
);

export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;
export type TodoActivityEvent = typeof todoActivityEvents.$inferSelect;
export type TodoActivityKind = (typeof todoActivityKind.enumValues)[number];
export type TodoVersion = typeof todoVersions.$inferSelect;
