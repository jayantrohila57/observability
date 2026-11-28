/**
 * Seeds v1 snapshots for todos that have no revision history yet.
 * Usage: pnpm backfill:versions
 */

import { config } from "dotenv";
import { count, sql } from "drizzle-orm";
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
    await db.execute(sql`
      INSERT INTO todo_versions (
        todo_id,
        version,
        title,
        description,
        status,
        priority,
        due_date
      )
      SELECT
        t.id,
        t.version,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date
      FROM todos t
      WHERE t.deleted_at IS NULL
        AND NOT EXISTS (
          SELECT 1
          FROM todo_versions tv
          WHERE tv.todo_id = t.id AND tv.version = t.version
        )
    `);

    const [{ total }] = await db
      .select({ total: count() })
      .from(schema.todoVersions);

    console.log(`Todo version rows: ${total}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
