"use client";

import { useCallback, useEffect, useState } from "react";

import type { Todo, TodoActivityEvent, TodoVersion } from "@/db/schema";
import { client } from "@/orpc/client";

/** `activity.list` only accepts PAGE_SIZE_OPTIONS (max 50). */
const INSIGHT_ACTIVITY_PAGE_LIMIT = 50;

export type TodoInsightLoadError = "fetch" | "not_found";

type InsightDataState = {
  todo: Todo | null;
  versions: TodoVersion[];
  activity: TodoActivityEvent[];
  loading: boolean;
  error: TodoInsightLoadError | null;
};

const EMPTY: InsightDataState = {
  todo: null,
  versions: [],
  activity: [],
  loading: false,
  error: null,
};

function readOrpcErrorCode(cause: unknown): string | null {
  if (!cause || typeof cause !== "object") {
    return null;
  }
  if (
    "code" in cause &&
    typeof (cause as { code: unknown }).code === "string"
  ) {
    return (cause as { code: string }).code;
  }
  return null;
}

async function loadInsightData(todoId: string): Promise<InsightDataState> {
  try {
    const [todo, versions, activityPage] = await Promise.all([
      client.todo.get({ id: todoId }),
      client.todo.listVersions({ id: todoId }),
      client.activity.list({
        todoId,
        page: 1,
        limit: INSIGHT_ACTIVITY_PAGE_LIMIT,
      }),
    ]);

    return {
      todo,
      versions,
      activity: activityPage.items,
      loading: false,
      error: null,
    };
  } catch (cause) {
    const code = readOrpcErrorCode(cause);
    return {
      todo: null,
      versions: [],
      activity: [],
      loading: false,
      error: code === "NOT_FOUND" ? "not_found" : "fetch",
    };
  }
}

export function useTodoInsightData(todoId: string | null, enabled: boolean) {
  const [state, setState] = useState<InsightDataState>(EMPTY);

  const runLoad = useCallback(async (id: string) => {
    setState({
      todo: null,
      versions: [],
      activity: [],
      loading: true,
      error: null,
    });
    const next = await loadInsightData(id);
    setState(next);
  }, []);

  useEffect(() => {
    if (!enabled || !todoId) {
      setState(EMPTY);
      return;
    }

    let cancelled = false;
    setState({
      todo: null,
      versions: [],
      activity: [],
      loading: true,
      error: null,
    });

    void loadInsightData(todoId).then((next) => {
      if (!cancelled) {
        setState(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, todoId]);

  const retry = useCallback(() => {
    if (!todoId || !enabled) {
      return;
    }
    void runLoad(todoId);
  }, [enabled, todoId, runLoad]);

  return { ...state, retry };
}
