/**
 * Wipes todos, versions, and activity; inserts synthetic data for local demos.
 *
 * Defaults: 1000 todos; ~20% carry version history up to v10 with activity audit.
 * Timestamps (created, updated, due, activity) are spread randomly across history.
 *
 * Usage:
 *   pnpm seed:todos
 *   SEED_TODO_COUNT=1000 pnpm seed:todos
 *   SEED_FAKER_SEED=42 pnpm seed:todos
 *   SEED_HISTORY_DAYS=540 pnpm seed:todos
 */

import { faker } from "@faker-js/faker";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../src/db/schema";

config({ path: ".env.local" });

type TodoInsert = typeof schema.todos.$inferInsert;
type VersionInsert = typeof schema.todoVersions.$inferInsert;
type ActivityInsert = typeof schema.todoActivityEvents.$inferInsert;

type ChangeEntry = {
  field: "title" | "description" | "status" | "priority" | "dueDate";
  from: string | null;
  to: string | null;
};

const STATUSES = schema.todoStatus.enumValues;
const PRIORITIES = schema.todoPriority.enumValues;

const DEFAULT_COUNT = 1000;
const DEFAULT_HISTORY_DAYS = 540;
const TODO_BATCH = 100;
const SIDE_TABLE_BATCH = 400;
/** Every Nth todo gets multi-version history (20%). */
const VERSIONED_EVERY = 5;
const MAX_VERSION = 10;
const MIN_VERSION_GAP_MS = 2 * 60 * 60 * 1000;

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

function parseHistoryDays(): number {
  const raw = process.env.SEED_HISTORY_DAYS;
  if (!raw) return DEFAULT_HISTORY_DAYS;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 30) return DEFAULT_HISTORY_DAYS;
  return Math.min(Math.floor(parsed), 3650);
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function historyStart(): Date {
  return new Date(Date.now() - parseHistoryDays() * 24 * 60 * 60 * 1000);
}

/** Random instant from history window through now (includes very recent rows). */
function randomPastInstant(until: Date = new Date()): Date {
  return faker.date.between({ from: historyStart(), to: until });
}

function randomBetween(from: Date, to: Date): Date {
  if (from.getTime() >= to.getTime()) {
    return to;
  }
  return faker.date.between({ from, to });
}

function nextVersionInstant(cursor: Date, until: Date = new Date()): Date {
  const earliest = new Date(cursor.getTime() + MIN_VERSION_GAP_MS);
  if (earliest.getTime() >= until.getTime()) {
    return until;
  }
  return randomBetween(earliest, until);
}

function pickStatus(index: number): (typeof STATUSES)[number] {
  if (index % 7 === 0) {
    return faker.helpers.arrayElement([...STATUSES]);
  }
  return STATUSES[index % STATUSES.length] ?? "todo";
}

function pickPriority(index: number): (typeof PRIORITIES)[number] {
  if (index % 5 === 0) {
    return faker.helpers.arrayElement([...PRIORITIES]);
  }
  return PRIORITIES[(index * 3) % PRIORITIES.length] ?? "medium";
}

function targetVersionForIndex(index: number): number {
  if (index % VERSIONED_EVERY !== 0) {
    return 1;
  }
  return 2 + (Math.floor(index / VERSIONED_EVERY) % (MAX_VERSION - 1));
}

function titleForIndex(index: number): string {
  const templates = [
    () => `[#${index + 1}] ${faker.hacker.verb()} ${faker.hacker.noun()}`,
    () => `${faker.company.buzzAdjective()} ${faker.commerce.product()}`,
    () => faker.lorem.sentence({ min: 4, max: 10 }).replace(/\.$/, ""),
    () => `Ops: ${faker.hacker.phrase()}`,
    () => `RFC — ${faker.word.words(3)}`,
  ];
  return faker.helpers.arrayElement(templates)().slice(0, 160);
}

type Snapshot = {
  title: string;
  description: string | null;
  status: (typeof STATUSES)[number];
  priority: (typeof PRIORITIES)[number];
  dueDate: string | null;
};

function randomDueDate(
  createdAt: Date,
  status: (typeof STATUSES)[number],
): string | null {
  if (faker.datatype.boolean(0.22)) {
    return null;
  }

  const now = new Date();
  const roll = faker.number.float({ min: 0, max: 1 });

  if (status === "done" || status === "cancelled") {
    return isoDate(randomBetween(createdAt, now));
  }

  if (roll < 0.28) {
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const from =
      createdAt.getTime() < yesterday.getTime() ? createdAt : yesterday;
    return isoDate(randomBetween(from, yesterday));
  }

  if (roll < 0.55) {
    return isoDate(randomBetween(createdAt, now));
  }

  const futureEnd = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
  return isoDate(randomBetween(now, futureEnd));
}

function randomDueDateMutation(
  prev: string | null,
  createdAt: Date,
): string | null {
  if (prev !== null && faker.datatype.boolean(0.35)) {
    return null;
  }
  return randomDueDate(createdAt, "todo");
}

function mutateSnapshot(
  prev: Snapshot,
  step: number,
  createdAt: Date,
): {
  next: Snapshot;
  change: ChangeEntry;
} {
  const field = step % 5;
  if (field === 0) {
    const nextTitle = `${prev.title} (rev ${step + 1})`.slice(0, 160);
    return {
      next: { ...prev, title: nextTitle },
      change: { field: "title", from: prev.title, to: nextTitle },
    };
  }
  if (field === 1) {
    const nextStatus = faker.helpers.arrayElement([...STATUSES]);
    return {
      next: { ...prev, status: nextStatus },
      change: { field: "status", from: prev.status, to: nextStatus },
    };
  }
  if (field === 2) {
    const nextPriority = faker.helpers.arrayElement([...PRIORITIES]);
    return {
      next: { ...prev, priority: nextPriority },
      change: { field: "priority", from: prev.priority, to: nextPriority },
    };
  }
  if (field === 3) {
    const nextDesc =
      prev.description === null
        ? faker.lorem.sentence().slice(0, 500)
        : `${prev.description} ${faker.lorem.words(2)}`.slice(0, 500);
    return {
      next: { ...prev, description: nextDesc },
      change: {
        field: "description",
        from: prev.description,
        to: nextDesc,
      },
    };
  }
  const nextDue = randomDueDateMutation(prev.dueDate, createdAt);
  return {
    next: { ...prev, dueDate: nextDue },
    change: { field: "dueDate", from: prev.dueDate, to: nextDue },
  };
}

function buildLifecycle(updatedAt: Date): {
  archivedAt: Date | null;
  deletedAt: Date | null;
} {
  const archived = faker.datatype.boolean(0.14);
  const deleted = archived
    ? faker.datatype.boolean(0.22)
    : faker.datatype.boolean(0.04);

  let archivedAt: Date | null = null;
  let deletedAt: Date | null = null;

  if (archived) {
    archivedAt = randomBetween(updatedAt, new Date());
  }
  if (deleted) {
    const from = archivedAt ?? updatedAt;
    deletedAt = randomBetween(from, new Date());
  }

  return { archivedAt, deletedAt };
}

type GeneratedTodo = {
  todo: TodoInsert;
  versions: VersionInsert[];
  events: ActivityInsert[];
};

function generateTodo(index: number): GeneratedTodo {
  const id = faker.string.uuid();
  const targetVersion = targetVersionForIndex(index);
  const createdAt = randomPastInstant();

  let snapshot: Snapshot = {
    title: titleForIndex(index),
    description: faker.datatype.boolean(0.72)
      ? faker.lorem.paragraph({ min: 1, max: 2 }).slice(0, 800)
      : null,
    status: pickStatus(index),
    priority: pickPriority(index),
    dueDate: null,
  };
  snapshot.dueDate = randomDueDate(createdAt, snapshot.status);

  const versionSnapshots: {
    version: number;
    at: Date;
    snap: Snapshot;
    change?: ChangeEntry;
  }[] = [{ version: 1, at: createdAt, snap: { ...snapshot } }];

  let cursor = createdAt;
  for (let v = 2; v <= targetVersion; v++) {
    cursor = nextVersionInstant(cursor);
    const { next, change } = mutateSnapshot(snapshot, v - 2, createdAt);
    snapshot = next;
    versionSnapshots.push({
      version: v,
      at: cursor,
      snap: { ...snapshot },
      change,
    });
  }

  const lastSnapshot = versionSnapshots[versionSnapshots.length - 1];
  const updatedAt =
    lastSnapshot?.at ??
    (targetVersion === 1 ? randomBetween(createdAt, new Date()) : createdAt);

  const { archivedAt, deletedAt } = buildLifecycle(updatedAt);

  const todo: TodoInsert = {
    id,
    title: snapshot.title,
    description: snapshot.description,
    status: snapshot.status,
    priority: snapshot.priority,
    dueDate: snapshot.dueDate,
    version: targetVersion,
    createdAt,
    updatedAt,
    archivedAt,
    deletedAt,
  };

  const versions: VersionInsert[] = versionSnapshots.map((row) => ({
    todoId: id,
    version: row.version,
    title: row.snap.title,
    description: row.snap.description,
    status: row.snap.status,
    priority: row.snap.priority,
    dueDate: row.snap.dueDate,
    recordedAt: row.at,
  }));

  const firstSnapshot = versionSnapshots[0];
  const events: ActivityInsert[] = [];

  if (firstSnapshot) {
    events.push({
      kind: "created",
      todoId: id,
      todoTitle: firstSnapshot.snap.title,
      todoVersion: 1,
      occurredAt: createdAt,
      detail: {
        version: 1,
        status: firstSnapshot.snap.status,
        priority: firstSnapshot.snap.priority,
      },
    });
  }

  for (let v = 2; v <= targetVersion; v++) {
    const curr = versionSnapshots[v - 1];
    if (!curr) continue;
    events.push({
      kind: "updated",
      todoId: id,
      todoTitle: curr.snap.title,
      todoVersion: v,
      occurredAt: curr.at,
      detail: {
        fromVersion: v - 1,
        toVersion: v,
        changes: curr.change ? [curr.change] : [],
      },
    });
  }

  if (archivedAt) {
    events.push({
      kind: "archived",
      todoId: id,
      todoTitle: snapshot.title,
      todoVersion: targetVersion,
      occurredAt: archivedAt,
      detail: { version: targetVersion },
    });
    if (faker.datatype.boolean(0.32)) {
      const restoredAt = randomBetween(archivedAt, new Date());
      if (!deletedAt || restoredAt < deletedAt) {
        events.push({
          kind: "restored",
          todoId: id,
          todoTitle: snapshot.title,
          todoVersion: targetVersion,
          occurredAt: restoredAt,
          detail: { version: targetVersion },
        });
      }
    }
  }

  if (deletedAt) {
    events.push({
      kind: "deleted",
      todoId: id,
      todoTitle: snapshot.title,
      todoVersion: targetVersion,
      occurredAt: deletedAt,
      detail: { version: targetVersion },
    });
  }

  return { todo, versions, events };
}

async function insertBatches<T>(
  label: string,
  rows: T[],
  batchSize: number,
  insert: (chunk: T[]) => Promise<void>,
) {
  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const chunk = rows.slice(offset, offset + batchSize);
    await insert(chunk);
    process.stdout.write(
      `  ${label}: ${Math.min(offset + chunk.length, rows.length)} / ${rows.length}\r`,
    );
  }
  process.stdout.write("\n");
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local or pass it in the environment.",
    );
  }

  const count = parseCount();
  const historyDays = parseHistoryDays();
  const seedRaw = process.env.SEED_FAKER_SEED ?? "observability-1000";
  const seedNumber = Number(seedRaw);
  faker.seed(
    Number.isFinite(seedNumber)
      ? seedNumber
      : [...seedRaw].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0),
  );

  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  try {
    console.log("Deleting activity events…");
    await db.delete(schema.todoActivityEvents);
    console.log("Deleting version snapshots…");
    await db.delete(schema.todoVersions);
    console.log("Deleting todos…");
    await db.delete(schema.todos);

    console.log(
      `Generating ${count} todos (random dates over last ${historyDays} days)…`,
    );
    const generated = Array.from({ length: count }, (_, index) =>
      generateTodo(index),
    );

    const versionedCount = generated.filter(
      (g) => g.todo.version && g.todo.version > 1,
    ).length;
    const maxVersion = generated.reduce(
      (max, g) => Math.max(max, g.todo.version ?? 1),
      1,
    );

    const todoRows = generated.map((g) => g.todo);
    const versionRows = generated.flatMap((g) => g.versions);
    const activityRows = generated.flatMap((g) => g.events);

    console.log(`Inserting todos (batch ${TODO_BATCH})…`);
    await insertBatches("todos", todoRows, TODO_BATCH, async (chunk) => {
      await db.insert(schema.todos).values(chunk);
    });

    console.log("Inserting versions…");
    await insertBatches(
      "versions",
      versionRows,
      SIDE_TABLE_BATCH,
      async (chunk) => {
        await db.insert(schema.todoVersions).values(chunk);
      },
    );

    console.log("Inserting activity…");
    await insertBatches(
      "activity",
      activityRows,
      SIDE_TABLE_BATCH,
      async (chunk) => {
        await db.insert(schema.todoActivityEvents).values(chunk);
      },
    );

    console.log(
      `Done. ${count} todos, ${versionRows.length} versions, ${activityRows.length} activity events.`,
    );
    console.log(
      `Multi-version: ${versionedCount} todos (~${Math.round((versionedCount / count) * 100)}%), max version v${maxVersion}.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
