import { describe, expect, it } from "vitest";

import { DEFAULT_PAGE_SIZE } from "../domain/todo.constants";
import {
  listTodoInputToUrlState,
  listUrlStateMatchesInput,
  serializeListTodoQuery,
} from "./list-todo-query-url";
import { parseListTodoQuery } from "./parse-list-todo-query";

describe("serializeListTodoQuery", () => {
  it("omits defaults", () => {
    expect(
      serializeListTodoQuery({
        page: 1,
        pageSize: DEFAULT_PAGE_SIZE,
        debouncedSearch: "",
        statusFilter: null,
        priorityFilter: null,
        dueDateRangeFilter: null,
        overdueFilter: false,
        priorityBandFilter: null,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    ).toBe("");
  });

  it("round-trips with parseListTodoQuery", () => {
    const state = {
      page: 3,
      pageSize: 50 as const,
      debouncedSearch: "deploy",
      statusFilter: "in_progress" as const,
      priorityFilter: null,
      dueDateRangeFilter: {
        from: "2026-11-10",
        to: "2026-11-18",
      },
      overdueFilter: true,
      priorityBandFilter: "high_urgent" as const,
      sortBy: "title" as const,
      sortOrder: "asc" as const,
    };
    const qs = serializeListTodoQuery(state);
    const parsed = parseListTodoQuery(new URLSearchParams(qs));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }
    expect(listUrlStateMatchesInput(state, parsed.data)).toBe(true);
    expect(listTodoInputToUrlState(parsed.data)).toEqual(state);
  });

  it("parses legacy dueDate as single-day range", () => {
    const parsed = parseListTodoQuery(
      new URLSearchParams("dueDate=2026-11-18"),
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }
    expect(parsed.data.dueFrom).toBe("2026-11-18");
    expect(parsed.data.dueTo).toBe("2026-11-18");
  });
});
