import { describe, expect, it } from "vitest";

import { createTodoSchema, updateTodoSchema } from "./todo.schema";

describe("updateTodoSchema", () => {
  it("does not apply create defaults on partial status", () => {
    const parsed = updateTodoSchema.parse({ status: "done" });
    expect(parsed).toEqual({ status: "done" });
    expect(parsed).not.toHaveProperty("priority", "medium");
  });

  it("rejects empty patches", () => {
    expect(() => updateTodoSchema.parse({})).toThrow();
  });
});

describe("createTodoSchema", () => {
  it("applies defaults for new todos", () => {
    const parsed = createTodoSchema.parse({ title: "Task" });
    expect(parsed.status).toBe("todo");
    expect(parsed.priority).toBe("medium");
  });
});
