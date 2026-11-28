/**
 * One-shot backfill of activity rows from existing todos (for local demos).
 *
 * Usage: pnpm backfill:activity
 */

import { config } from "dotenv";
import { count, isNotNull, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../src/db/schema";

config({ path: ".env.local" });

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  try {
    const [{ existing }] = await db
      .select({ existing: count() })
      .from(schema.todoActivityEvents);

    if (Number(existing) > 0) {
      console.log(`Skipping: ${existing} activity rows already exist.`);
      return;
    }

    const rows = await db
      .select()
      .from(schema.todos)
      .where(isNull(schema.todos.deletedAt))
      .limit(500);

    const inserts: (typeof schema.todoActivityEvents.$inferInsert)[] = [];

    for (const todo of rows) {
      inserts.push({
        kind: "created",
        todoId: todo.id,
        todoTitle: todo.title,
        occurredAt: todo.createdAt,
        detail: { status: todo.status, priority: todo.priority },
      });
      if (todo.archivedAt) {
        inserts.push({
          kind: "archived",
          todoId: todo.id,
          todoTitle: todo.title,
          occurredAt: todo.archivedAt,
        });
      }
    }

    const deleted = await db
      .select({
        id: schema.todos.id,
        title: schema.todos.title,
        deletedAt: schema.todos.deletedAt,
      })
      .from(schema.todos)
      .where(isNotNull(schema.todos.deletedAt))
      .limit(200);

    for (const row of deleted) {
      if (!row.deletedAt) continue;
      inserts.push({
        kind: "deleted",
        todoId: row.id,
        todoTitle: row.title,
        occurredAt: row.deletedAt,
      });
    }

    for (let i = 0; i < inserts.length; i += 200) {
      await db
        .insert(schema.todoActivityEvents)
        .values(inserts.slice(i, i + 200));
    }

    console.log(`Backfilled ${inserts.length} activity events.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
