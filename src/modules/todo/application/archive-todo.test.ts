import { describe, expect, it } from "vitest";

import { listTodoQuerySchema, withListScope } from "../todo.schema";
import { todoListScopeSchema, todoScopeWhere } from "./todo-list-scope";

describe("todo list scope", () => {
  it("URL/API query schema has no scope field", () => {
    const parsed = listTodoQuerySchema.parse({});
    expect(parsed).not.toHaveProperty("scope");
  });

  it("withListScope pins active on server", () => {
    const query = listTodoQuerySchema.parse({ page: 2 });
    const input = withListScope(query, todoListScopeSchema.active);
    expect(input.scope).toBe("active");
    expect(input.page).toBe(2);
  });

  it("withListScope pins archived on server", () => {
    const input = withListScope(
      listTodoQuerySchema.parse({ sortBy: "archivedAt" }),
      todoListScopeSchema.archived,
    );
    expect(input.scope).toBe("archived");
    expect(input.sortBy).toBe("archivedAt");
  });

  it("todoScopeWhere builds filters for both branches", () => {
    expect(todoScopeWhere("active")).toBeTruthy();
    expect(todoScopeWhere("archived")).toBeTruthy();
  });
});
