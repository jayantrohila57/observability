/**
 * Wipes all todos and inserts synthetic rows for local/dev demos (stats + sparklines).
 *
 * Usage:
 *   DATABASE_URL=postgresql://... pnpm seed:todos
 *   SEED_TODO_COUNT=800 pnpm seed:todos
 *   SEED_ARCHIVED_FRACTION=0.15 pnpm seed:todos
 */

import { faker } from "@faker-js/faker";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../src/db/schema";

config({ path: ".env.local" });

const STATUSES = schema.todoStatus.enumValues;
const PRIORITIES = schema.todoPriority.enumValues;

const DEFAULT_COUNT = 600;
const BATCH_SIZE = 150;
/** Share of seeded rows that appear on the archive page (archived_at set). */
const DEFAULT_ARCHIVED_FRACTION = 0.12;

function parseArchivedFraction(): number {
  const raw = process.env.SEED_ARCHIVED_FRACTION;
  if (!raw) return DEFAULT_ARCHIVED_FRACTION;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_ARCHIVED_FRACTION;
  return Math.min(parsed, 0.5);
}

function parseCount(): number {
  const fromEnv = process.env.SEED_TODO_COUNT;
  if (fromEnv) {
    const parsed = Number(fromEnv);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(Math.floor(parsed), 20_000);
    }
  }
  const arg = process.argv[2];
  if (arg) {
    const parsed = Number(arg);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(Math.floor(parsed), 20_000);
    }
  }
  return DEFAULT_COUNT;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function weightedStatus(): (typeof STATUSES)[number] {
  const roll = faker.number.float({ min: 0, max: 1 });
  if (roll < 0.12) return "backlog";
  if (roll < 0.38) return "todo";
  if (roll < 0.52) return "in_progress";
  if (roll < 0.62) return "on_hold";
  if (roll < 0.68) return "blocked";
  if (roll < 0.9) return "done";
  return "cancelled";
}

function buildTodoRow(
  _index: number,
  archivedFraction: number,
): typeof schema.todos.$inferInsert {
  const status = weightedStatus();
  const createdAt = faker.date.between({
    from: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    to: new Date(),
  });

  let updatedAt = createdAt;
  if (status !== "todo" || faker.datatype.boolean(0.35)) {
    updatedAt = faker.date.between({ from: createdAt, to: new Date() });
  }

  let dueDate: string | null = null;
  if (faker.datatype.boolean(0.72)) {
    if (
      (status === "done" || status === "cancelled") &&
      faker.datatype.boolean(0.7)
    ) {
      dueDate = isoDate(faker.date.between({ from: createdAt, to: updatedAt }));
    } else if (faker.datatype.boolean(0.22)) {
      dueDate = isoDate(
        faker.date.between({
          from: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
          to: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        }),
      );
    } else {
      dueDate = isoDate(
        faker.date.between({
          from: new Date(),
          to: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        }),
      );
    }
  }

  const title = faker.helpers.arrayElement([
    () => faker.hacker.phrase(),
    () => faker.company.buzzPhrase(),
    () => `${faker.commerce.productAdjective()} ${faker.commerce.product()}`,
    () => faker.lorem.sentence({ min: 3, max: 8 }).replace(/\.$/, ""),
  ])();

  const description =
    faker.helpers.maybe(
      () =>
        faker.helpers
          .multiple(() => faker.lorem.sentence(), {
            count: { min: 1, max: 4 },
          })
          .join(" "),
      { probability: 0.82 },
    ) ?? null;

  const archivedAt =
    archivedFraction > 0 && faker.datatype.boolean(archivedFraction)
      ? faker.date.between({ from: updatedAt, to: new Date() })
      : null;

  return {
    title: title.slice(0, 160),
    description: description ? description.slice(0, 2000) : null,
    status,
    priority: faker.helpers.arrayElement([...PRIORITIES]),
    dueDate,
    createdAt,
    updatedAt,
    archivedAt,
  };
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local or pass it in the environment.",
    );
  }

  const count = parseCount();
  const archivedFraction = parseArchivedFraction();
  const seed = process.env.SEED_FAKER_SEED;
  if (seed) {
    faker.seed(Number(seed));
  }

  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  try {
    console.log(`Deleting activity, versions, and todos…`);
    await db.delete(schema.todoActivityEvents);
    await db.delete(schema.todoVersions);
    await db.delete(schema.todos);

    console.log(`Inserting ${count} todos (faker)…`);
    for (let offset = 0; offset < count; offset += BATCH_SIZE) {
      const batchCount = Math.min(BATCH_SIZE, count - offset);
      const rows = Array.from({ length: batchCount }, (_, i) =>
        buildTodoRow(offset + i, archivedFraction),
      );
      await db.insert(schema.todos).values(rows);
      process.stdout.write(
        `  ${Math.min(offset + batchCount, count)} / ${count}\r`,
      );
    }

    console.log(`\nDone. Seeded ${count} todos.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
