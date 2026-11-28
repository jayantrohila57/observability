import { and, eq, gte, ilike, lte, type SQL, sql } from "drizzle-orm";

import { todoActivityEvents } from "@/db/schema";

import type { ListActivityInput } from "../activity.schema";
import { activityRangeBounds } from "../domain/activity-date-range";

export type ActivityFilterInput = Pick<
  ListActivityInput,
  | "todoId"
  | "search"
  | "kind"
  | "status"
  | "priority"
  | "occurredFrom"
  | "occurredTo"
>;

type BuildActivityWhereOptions = {
  /** Keep breakdown meaningful while a single action filter is selected in the feed. */
  omitKind?: boolean;
  omitDateRange?: boolean;
};

export function buildActivityWhereConditions(
  input: ActivityFilterInput,
  options: BuildActivityWhereOptions = {},
): SQL[] {
  const filters: SQL[] = [];

  if (input.todoId) {
    filters.push(eq(todoActivityEvents.todoId, input.todoId));
  }

  const search = input.search?.trim();
  if (search) {
    filters.push(ilike(todoActivityEvents.todoTitle, `%${search}%`));
  }

  if (input.kind && !options.omitKind) {
    filters.push(eq(todoActivityEvents.kind, input.kind));
  }

  if (input.status) {
    const status = input.status;
    filters.push(
      sql`(
        (${todoActivityEvents.kind} = 'created' AND ${todoActivityEvents.detail}->>'status' = ${status})
        OR
        (${todoActivityEvents.kind} = 'updated' AND EXISTS (
          SELECT 1
          FROM jsonb_array_elements(
            CASE
              WHEN jsonb_typeof(${todoActivityEvents.detail}->'changes') = 'array'
              THEN ${todoActivityEvents.detail}->'changes'
              ELSE '[]'::jsonb
            END
          ) AS change_row
          WHERE change_row->>'field' = 'status'
            AND (change_row->>'to' = ${status} OR change_row->>'from' = ${status})
        ))
      )`,
    );
  }

  if (input.priority) {
    const priority = input.priority;
    filters.push(
      sql`(
        (${todoActivityEvents.kind} = 'created' AND ${todoActivityEvents.detail}->>'priority' = ${priority})
        OR
        (${todoActivityEvents.kind} = 'updated' AND EXISTS (
          SELECT 1
          FROM jsonb_array_elements(
            CASE
              WHEN jsonb_typeof(${todoActivityEvents.detail}->'changes') = 'array'
              THEN ${todoActivityEvents.detail}->'changes'
              ELSE '[]'::jsonb
            END
          ) AS change_row
          WHERE change_row->>'field' = 'priority'
            AND (change_row->>'to' = ${priority} OR change_row->>'from' = ${priority})
        ))
      )`,
    );
  }

  if (!options.omitDateRange && input.occurredFrom && input.occurredTo) {
    const { from, to } = activityRangeBounds({
      from: input.occurredFrom,
      to: input.occurredTo,
    });
    filters.push(
      gte(todoActivityEvents.occurredAt, from),
      lte(todoActivityEvents.occurredAt, to),
    );
  }

  return filters;
}

export function activityWhereClause(
  input: ActivityFilterInput,
  options?: BuildActivityWhereOptions,
): SQL | undefined {
  const filters = buildActivityWhereConditions(input, options);
  if (filters.length === 0) {
    return undefined;
  }
  return filters.length === 1 ? filters[0] : and(...filters);
}
