/**
 * Marks a random sample of active todos as archived (does not delete rows).
 *
 * Usage:
 *   pnpm seed:archive-sample
 *   ARCHIVE_SAMPLE_COUNT=80 pnpm seed:archive-sample
 */

import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../src/db/schema";

config({ path: ".env.local" });

const DEFAULT_SAMPLE = 48;

function parseSampleCount(): number {
  const fromEnv = process.env.ARCHIVE_SAMPLE_COUNT;
  if (fromEnv) {
    const parsed = Number(fromEnv);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(Math.floor(parsed), 5_000);
    }
  }
  const arg = process.argv[2];
  if (arg) {
    const parsed = Number(arg);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(Math.floor(parsed), 5_000);
    }
  }
  return DEFAULT_SAMPLE;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local or pass it in the environment.",
    );
  }

  const sample = parseSampleCount();
  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  try {
    const result = await db.execute(sql`
      WITH picked AS (
        SELECT id, updated_at
        FROM todos
        WHERE archived_at IS NULL
        ORDER BY random()
        LIMIT ${sql.raw(String(sample))}
      )
      UPDATE todos AS t
      SET
        archived_at = picked.updated_at + (random() * interval '14 days'),
        updated_at = picked.updated_at + (random() * interval '14 days')
      FROM picked
      WHERE t.id = picked.id
    `);

    const archived = Number(result.rowCount ?? 0);
    const [{ active, archivedTotal }] = await db
      .select({
        active: sql<number>`count(*) filter (where ${schema.todos.archivedAt} is null)::int`,
        archivedTotal: sql<number>`count(*) filter (where ${schema.todos.archivedAt} is not null)::int`,
      })
      .from(schema.todos);

    console.log(
      `Archived ${archived} todos. Totals: ${active} active, ${archivedTotal} archived.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
