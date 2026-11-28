/**
 * Wipes todos, version snapshots, and activity audit rows, then inserts curated
 * scenarios for local demos (activity feed, versioning, archive lifecycle).
 *
 * Usage: pnpm seed:demo
 */

import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import type { TodoActivityKind } from "../src/db/schema";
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

type DemoEvent = {
  kind: TodoActivityKind;
  occurredAt: Date;
  todoTitle: string;
  todoVersion?: number;
  detail?: Record<string, unknown> | null;
};

type DemoVersion = Omit<VersionInsert, "todoId" | "id">;

type DemoScenario = {
  id: string;
  todo: TodoInsert;
  versions: DemoVersion[];
  events: DemoEvent[];
};

function atDaysAgo(days: number, hours = 10, minutes = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

const SCENARIOS: DemoScenario[] = [
  {
    id: "a1000000-0000-4000-8000-000000000001",
    todo: {
      id: "a1000000-0000-4000-8000-000000000001",
      title: "Ship observability dashboard",
      description: "Wire KPI cards, sparklines, and activity audit trail.",
      status: "in_progress",
      priority: "high",
      dueDate: isoDate(atDaysAgo(-14)),
      version: 3,
      createdAt: atDaysAgo(28, 9, 15),
      updatedAt: atDaysAgo(3, 16, 40),
    },
    versions: [
      {
        version: 1,
        title: "Observability dashboard MVP",
        description: null,
        status: "todo",
        priority: "medium",
        dueDate: null,
        recordedAt: atDaysAgo(28, 9, 15),
      },
      {
        version: 2,
        title: "Ship observability dashboard",
        description: null,
        status: "in_progress",
        priority: "medium",
        dueDate: null,
        recordedAt: atDaysAgo(18, 11, 0),
      },
      {
        version: 3,
        title: "Ship observability dashboard",
        description: "Wire KPI cards, sparklines, and activity audit trail.",
        status: "in_progress",
        priority: "high",
        dueDate: isoDate(atDaysAgo(-14)),
        recordedAt: atDaysAgo(3, 16, 40),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(28, 9, 15),
        todoTitle: "Observability dashboard MVP",
        todoVersion: 1,
        detail: { version: 1, status: "todo", priority: "medium" },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(18, 11, 0),
        todoTitle: "Ship observability dashboard",
        todoVersion: 2,
        detail: {
          fromVersion: 1,
          toVersion: 2,
          changes: [
            {
              field: "title",
              from: "Observability dashboard MVP",
              to: "Ship observability dashboard",
            },
            {
              field: "status",
              from: "todo",
              to: "in_progress",
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(3, 16, 40),
        todoTitle: "Ship observability dashboard",
        todoVersion: 3,
        detail: {
          fromVersion: 2,
          toVersion: 3,
          changes: [
            {
              field: "description",
              from: null,
              to: "Wire KPI cards, sparklines, and activity audit trail.",
            },
            {
              field: "priority",
              from: "medium",
              to: "high",
            },
            {
              field: "dueDate",
              from: null,
              to: isoDate(atDaysAgo(-14)),
            },
          ] satisfies ChangeEntry[],
        },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000002",
    todo: {
      id: "a1000000-0000-4000-8000-000000000002",
      title: "Write runbook for on-call",
      description: null,
      status: "todo",
      priority: "low",
      dueDate: null,
      version: 1,
      createdAt: atDaysAgo(5, 14, 20),
      updatedAt: atDaysAgo(5, 14, 20),
    },
    versions: [
      {
        version: 1,
        title: "Write runbook for on-call",
        description: null,
        status: "todo",
        priority: "low",
        dueDate: null,
        recordedAt: atDaysAgo(5, 14, 20),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(5, 14, 20),
        todoTitle: "Write runbook for on-call",
        todoVersion: 1,
        detail: { version: 1, status: "todo", priority: "low" },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000003",
    todo: {
      id: "a1000000-0000-4000-8000-000000000003",
      title: "Migrate legacy metrics pipeline",
      description: "Paused while vendor contract renews.",
      status: "todo",
      priority: "medium",
      dueDate: isoDate(atDaysAgo(-30)),
      version: 2,
      createdAt: atDaysAgo(42, 8, 0),
      updatedAt: atDaysAgo(8, 13, 5),
      archivedAt: atDaysAgo(2, 17, 30),
    },
    versions: [
      {
        version: 1,
        title: "Migrate legacy metrics",
        description: null,
        status: "in_progress",
        priority: "high",
        dueDate: isoDate(atDaysAgo(10)),
        recordedAt: atDaysAgo(42, 8, 0),
      },
      {
        version: 2,
        title: "Migrate legacy metrics pipeline",
        description: "Paused while vendor contract renews.",
        status: "todo",
        priority: "medium",
        dueDate: isoDate(atDaysAgo(-30)),
        recordedAt: atDaysAgo(8, 13, 5),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(42, 8, 0),
        todoTitle: "Migrate legacy metrics",
        todoVersion: 1,
        detail: { version: 1, status: "in_progress", priority: "high" },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(8, 13, 5),
        todoTitle: "Migrate legacy metrics pipeline",
        todoVersion: 2,
        detail: {
          fromVersion: 1,
          toVersion: 2,
          changes: [
            {
              field: "title",
              from: "Migrate legacy metrics",
              to: "Migrate legacy metrics pipeline",
            },
            {
              field: "description",
              from: null,
              to: "Paused while vendor contract renews.",
            },
            {
              field: "status",
              from: "in_progress",
              to: "todo",
            },
            {
              field: "priority",
              from: "high",
              to: "medium",
            },
            {
              field: "dueDate",
              from: isoDate(atDaysAgo(10)),
              to: isoDate(atDaysAgo(-30)),
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "archived",
        occurredAt: atDaysAgo(2, 17, 30),
        todoTitle: "Migrate legacy metrics pipeline",
        todoVersion: 2,
        detail: { version: 2 },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000004",
    todo: {
      id: "a1000000-0000-4000-8000-000000000004",
      title: "Refresh SLO definitions",
      description: "Align error budgets with new tiering.",
      status: "done",
      priority: "medium",
      dueDate: isoDate(atDaysAgo(7)),
      version: 2,
      createdAt: atDaysAgo(55, 10, 0),
      updatedAt: atDaysAgo(12, 15, 45),
    },
    versions: [
      {
        version: 1,
        title: "Audit SLO definitions",
        description: null,
        status: "todo",
        priority: "low",
        dueDate: null,
        recordedAt: atDaysAgo(55, 10, 0),
      },
      {
        version: 2,
        title: "Refresh SLO definitions",
        description: "Align error budgets with new tiering.",
        status: "done",
        priority: "medium",
        dueDate: isoDate(atDaysAgo(7)),
        recordedAt: atDaysAgo(12, 15, 45),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(55, 10, 0),
        todoTitle: "Audit SLO definitions",
        todoVersion: 1,
        detail: { version: 1, status: "todo", priority: "low" },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(20, 9, 30),
        todoTitle: "Refresh SLO definitions",
        todoVersion: 2,
        detail: {
          fromVersion: 1,
          toVersion: 2,
          changes: [
            {
              field: "title",
              from: "Audit SLO definitions",
              to: "Refresh SLO definitions",
            },
            {
              field: "description",
              from: null,
              to: "Align error budgets with new tiering.",
            },
            {
              field: "status",
              from: "todo",
              to: "done",
            },
            {
              field: "priority",
              from: "low",
              to: "medium",
            },
            {
              field: "dueDate",
              from: null,
              to: isoDate(atDaysAgo(7)),
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "archived",
        occurredAt: atDaysAgo(14, 18, 0),
        todoTitle: "Refresh SLO definitions",
        todoVersion: 2,
        detail: { version: 2 },
      },
      {
        kind: "restored",
        occurredAt: atDaysAgo(12, 15, 45),
        todoTitle: "Refresh SLO definitions",
        todoVersion: 2,
        detail: { version: 2 },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000005",
    todo: {
      id: "a1000000-0000-4000-8000-000000000005",
      title: "Remove stale feature flags",
      description: null,
      status: "done",
      priority: "low",
      dueDate: null,
      version: 2,
      createdAt: atDaysAgo(36, 11, 30),
      updatedAt: atDaysAgo(4, 9, 0),
      archivedAt: atDaysAgo(3, 12, 0),
      deletedAt: atDaysAgo(1, 8, 15),
    },
    versions: [
      {
        version: 1,
        title: "Remove stale feature flags",
        description: null,
        status: "in_progress",
        priority: "medium",
        dueDate: null,
        recordedAt: atDaysAgo(36, 11, 30),
      },
      {
        version: 2,
        title: "Remove stale feature flags",
        description: null,
        status: "done",
        priority: "low",
        dueDate: null,
        recordedAt: atDaysAgo(5, 10, 0),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(36, 11, 30),
        todoTitle: "Remove stale feature flags",
        todoVersion: 1,
        detail: { version: 1, status: "in_progress", priority: "medium" },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(5, 10, 0),
        todoTitle: "Remove stale feature flags",
        todoVersion: 2,
        detail: {
          fromVersion: 1,
          toVersion: 2,
          changes: [
            {
              field: "status",
              from: "in_progress",
              to: "done",
            },
            {
              field: "priority",
              from: "medium",
              to: "low",
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "archived",
        occurredAt: atDaysAgo(3, 12, 0),
        todoTitle: "Remove stale feature flags",
        todoVersion: 2,
        detail: { version: 2 },
      },
      {
        kind: "deleted",
        occurredAt: atDaysAgo(1, 8, 15),
        todoTitle: "Remove stale feature flags",
        todoVersion: 2,
        detail: { version: 2 },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000006",
    todo: {
      id: "a1000000-0000-4000-8000-000000000006",
      title: "October release checklist",
      description: null,
      status: "done",
      priority: "high",
      dueDate: isoDate(atDaysAgo(35)),
      version: 1,
      createdAt: atDaysAgo(62, 9, 0),
      updatedAt: atDaysAgo(62, 9, 0),
    },
    versions: [
      {
        version: 1,
        title: "October release checklist",
        description: null,
        status: "done",
        priority: "high",
        dueDate: isoDate(atDaysAgo(35)),
        recordedAt: atDaysAgo(62, 9, 0),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(62, 9, 0),
        todoTitle: "October release checklist",
        todoVersion: 1,
        detail: { version: 1, status: "done", priority: "high" },
      },
    ],
  },
  {
    id: "a1000000-0000-4000-8000-000000000007",
    todo: {
      id: "a1000000-0000-4000-8000-000000000007",
      title: "Tune alert noise ratio",
      description: "Focus on paging SLO burn alerts only.",
      status: "in_progress",
      priority: "high",
      dueDate: isoDate(atDaysAgo(2)),
      version: 4,
      createdAt: atDaysAgo(20, 16, 0),
      updatedAt: atDaysAgo(0, 11, 5),
    },
    versions: [
      {
        version: 1,
        title: "Tune alert noise",
        description: null,
        status: "todo",
        priority: "medium",
        dueDate: null,
        recordedAt: atDaysAgo(20, 16, 0),
      },
      {
        version: 2,
        title: "Tune alert noise ratio",
        description: null,
        status: "todo",
        priority: "high",
        dueDate: null,
        recordedAt: atDaysAgo(15, 10, 0),
      },
      {
        version: 3,
        title: "Tune alert noise ratio",
        description: "Focus on paging SLO burn alerts only.",
        status: "in_progress",
        priority: "high",
        dueDate: isoDate(atDaysAgo(5)),
        recordedAt: atDaysAgo(7, 14, 30),
      },
      {
        version: 4,
        title: "Tune alert noise ratio",
        description: "Focus on paging SLO burn alerts only.",
        status: "in_progress",
        priority: "high",
        dueDate: isoDate(atDaysAgo(2)),
        recordedAt: atDaysAgo(0, 11, 5),
      },
    ],
    events: [
      {
        kind: "created",
        occurredAt: atDaysAgo(20, 16, 0),
        todoTitle: "Tune alert noise",
        todoVersion: 1,
        detail: { version: 1, status: "todo", priority: "medium" },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(15, 10, 0),
        todoTitle: "Tune alert noise ratio",
        todoVersion: 2,
        detail: {
          fromVersion: 1,
          toVersion: 2,
          changes: [
            {
              field: "title",
              from: "Tune alert noise",
              to: "Tune alert noise ratio",
            },
            {
              field: "priority",
              from: "medium",
              to: "high",
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(7, 14, 30),
        todoTitle: "Tune alert noise ratio",
        todoVersion: 3,
        detail: {
          fromVersion: 2,
          toVersion: 3,
          changes: [
            {
              field: "description",
              from: null,
              to: "Focus on paging SLO burn alerts only.",
            },
            {
              field: "status",
              from: "todo",
              to: "in_progress",
            },
            {
              field: "dueDate",
              from: null,
              to: isoDate(atDaysAgo(5)),
            },
          ] satisfies ChangeEntry[],
        },
      },
      {
        kind: "updated",
        occurredAt: atDaysAgo(0, 11, 5),
        todoTitle: "Tune alert noise ratio",
        todoVersion: 4,
        detail: {
          fromVersion: 3,
          toVersion: 4,
          changes: [
            {
              field: "dueDate",
              from: isoDate(atDaysAgo(5)),
              to: isoDate(atDaysAgo(2)),
            },
          ] satisfies ChangeEntry[],
        },
      },
    ],
  },
];

/** Extra active todos so the main list is not empty (create-only audit). */
const FILLER_TODOS: TodoInsert[] = [
  {
    title: "Document tracing sampling policy",
    description: "Head-based vs tail-based tradeoffs.",
    status: "todo",
    priority: "medium",
    dueDate: isoDate(atDaysAgo(-7)),
    version: 1,
    createdAt: atDaysAgo(2, 8, 0),
    updatedAt: atDaysAgo(2, 8, 0),
  },
  {
    title: "Review PagerDuty escalation paths",
    status: "in_progress",
    priority: "high",
    dueDate: isoDate(atDaysAgo(3)),
    version: 1,
    createdAt: atDaysAgo(9, 13, 0),
    updatedAt: atDaysAgo(9, 13, 0),
  },
  {
    title: "Prototype cost attribution tags",
    status: "todo",
    priority: "low",
    version: 1,
    createdAt: atDaysAgo(1, 17, 30),
    updatedAt: atDaysAgo(1, 17, 30),
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local or pass it in the environment.",
    );
  }

  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  try {
    console.log("Deleting activity events…");
    await db.delete(schema.todoActivityEvents);
    console.log("Deleting version snapshots…");
    await db.delete(schema.todoVersions);
    console.log("Deleting todos…");
    await db.delete(schema.todos);

    const todoRows: TodoInsert[] = SCENARIOS.map((s) => s.todo);
    const versionRows: VersionInsert[] = SCENARIOS.flatMap((s) =>
      s.versions.map((v) => ({ ...v, todoId: s.id })),
    );
    const activityRows: ActivityInsert[] = SCENARIOS.flatMap((s) =>
      s.events.map((e) => ({
        kind: e.kind,
        todoId: s.id,
        todoTitle: e.todoTitle,
        todoVersion: e.todoVersion,
        detail: e.detail ?? null,
        occurredAt: e.occurredAt,
      })),
    );

    console.log(`Inserting ${todoRows.length} curated todos…`);
    await db.insert(schema.todos).values(todoRows);
    await db.insert(schema.todoVersions).values(versionRows);
    await db.insert(schema.todoActivityEvents).values(activityRows);

    console.log(`Inserting ${FILLER_TODOS.length} filler todos…`);
    const insertedFillers = await db
      .insert(schema.todos)
      .values(FILLER_TODOS)
      .returning();

    const fillerVersions: VersionInsert[] = insertedFillers.map((todo) => ({
      todoId: todo.id,
      version: todo.version,
      title: todo.title,
      description: todo.description,
      status: todo.status,
      priority: todo.priority,
      dueDate: todo.dueDate,
      recordedAt: todo.createdAt,
    }));

    const fillerActivity: ActivityInsert[] = insertedFillers.map((todo) => ({
      kind: "created" as const,
      todoId: todo.id,
      todoTitle: todo.title,
      todoVersion: todo.version,
      occurredAt: todo.createdAt,
      detail: {
        version: todo.version,
        status: todo.status,
        priority: todo.priority,
      },
    }));

    await db.insert(schema.todoVersions).values(fillerVersions);
    await db.insert(schema.todoActivityEvents).values(fillerActivity);

    console.log(
      `Done. ${todoRows.length + FILLER_TODOS.length} todos, ${versionRows.length + fillerVersions.length} versions, ${activityRows.length + fillerActivity.length} activity events.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
