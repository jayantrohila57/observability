import {
  date,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const todoStatus = pgEnum("todo_status", [
  "todo",
  "in_progress",
  "done",
]);

export const todoPriority = pgEnum("todo_priority", ["low", "medium", "high"]);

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
});

export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;
