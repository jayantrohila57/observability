import { inArray } from "drizzle-orm";

import { getDb } from "@/db";
import { todoActivityEvents } from "@/db/schema";
import { statusColors } from "@/lib/workflow-colors";
import { STATUS_LABELS } from "@/modules/todo/domain/todo.constants";
import type { TodoStatus } from "@/modules/todo/domain/todo.types";
import { isTodoStatus } from "@/modules/todo/domain/todo-enums";

import type {
  StatusTransitionSankeyDatum,
  StatusTransitionSankeyPair,
} from "../domain/activity.types";

const LABEL_BY_STATUS = STATUS_LABELS;
const IN_PROGRESS = STATUS_LABELS.in_progress;

/** Entry statuses that typically move into active work. */
const TO_IN_PROGRESS_SOURCES = [
  "backlog",
  "todo",
] as const satisfies readonly TodoStatus[];

/** Outcomes after active work. */
const FROM_IN_PROGRESS_TARGETS = [
  "on_hold",
  "blocked",
  "done",
  "cancelled",
] as const satisfies readonly TodoStatus[];

function linkKey(source: string, target: string) {
  return `${source}\u0000${target}`;
}

function collectStatusLinkCounts(): Promise<Map<string, number>> {
  const db = getDb();
  return db
    .select({
      detail: todoActivityEvents.detail,
    })
    .from(todoActivityEvents)
    .where(inArray(todoActivityEvents.kind, ["updated"]))
    .then((rows) => {
      const counts = new Map<string, number>();
      for (const row of rows) {
        const detail = row.detail;
        if (!detail || typeof detail !== "object") {
          continue;
        }
        const changes = detail.changes;
        if (!Array.isArray(changes)) {
          continue;
        }
        for (const entry of changes) {
          if (!entry || typeof entry !== "object") {
            continue;
          }
          if ((entry as { field?: unknown }).field !== "status") {
            continue;
          }
          const from = (entry as { from?: unknown }).from;
          const to = (entry as { to?: unknown }).to;
          if (typeof from !== "string" || !isTodoStatus(from)) {
            continue;
          }
          if (typeof to !== "string" || !isTodoStatus(to)) {
            continue;
          }
          if (from === to) {
            continue;
          }
          const source = LABEL_BY_STATUS[from];
          const target = LABEL_BY_STATUS[to];
          const key = linkKey(source, target);
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
      return counts;
    });
}

function buildDatum(
  links: StatusTransitionSankeyDatum["links"],
  orderedLabels: readonly string[],
): StatusTransitionSankeyDatum {
  const active = new Set<string>();
  for (const link of links) {
    active.add(link.source);
    active.add(link.target);
  }

  const nodes = orderedLabels
    .filter((name) => active.has(name))
    .map((name) => {
      const status = Object.entries(LABEL_BY_STATUS).find(
        ([, label]) => label === name,
      )?.[0] as TodoStatus | undefined;
      return {
        name,
        color: status ? statusColors[status] : undefined,
      };
    });

  return { nodes, links };
}

export async function getStatusTransitions(): Promise<StatusTransitionSankeyPair> {
  const counts = await collectStatusLinkCounts();

  const toInProgressLinks: StatusTransitionSankeyDatum["links"] = [];
  for (const status of TO_IN_PROGRESS_SOURCES) {
    const source = LABEL_BY_STATUS[status];
    const value = counts.get(linkKey(source, IN_PROGRESS));
    if (value && value > 0) {
      toInProgressLinks.push({ source, target: IN_PROGRESS, value });
    }
  }

  const fromInProgressLinks: StatusTransitionSankeyDatum["links"] = [];
  for (const status of FROM_IN_PROGRESS_TARGETS) {
    const target = LABEL_BY_STATUS[status];
    const value = counts.get(linkKey(IN_PROGRESS, target));
    if (value && value > 0) {
      fromInProgressLinks.push({ source: IN_PROGRESS, target, value });
    }
  }

  const inbound = toInProgressLinks.map((link) => ({
    label: link.source,
    count: link.value,
  }));
  const outbound = fromInProgressLinks.map((link) => ({
    label: link.target,
    count: link.value,
  }));
  const inboundTotal = inbound.reduce((sum, row) => sum + row.count, 0);
  const outboundTotal = outbound.reduce((sum, row) => sum + row.count, 0);

  return {
    toInProgress: buildDatum(toInProgressLinks, [
      LABEL_BY_STATUS.backlog,
      LABEL_BY_STATUS.todo,
      IN_PROGRESS,
    ]),
    fromInProgress: buildDatum(fromInProgressLinks, [
      IN_PROGRESS,
      LABEL_BY_STATUS.on_hold,
      LABEL_BY_STATUS.blocked,
      LABEL_BY_STATUS.done,
      LABEL_BY_STATUS.cancelled,
    ]),
    inProgressSummary: {
      inboundTotal,
      outboundTotal,
      inbound,
      outbound,
    },
  };
}
