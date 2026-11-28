import { describe, expect, it } from "vitest";

import { pickDefinedUpdatePayload } from "./bulk-update-payload";

describe("pickDefinedUpdatePayload", () => {
  it("includes only explicitly set fields", () => {
    expect(pickDefinedUpdatePayload({ status: "done" })).toEqual({
      status: "done",
    });
    expect(pickDefinedUpdatePayload({ priority: "high" })).toEqual({
      priority: "high",
    });
  });

  it("omits undefined fields so defaults are not implied", () => {
    expect(pickDefinedUpdatePayload({})).toEqual({});
    expect(
      pickDefinedUpdatePayload({
        status: undefined,
        priority: "low",
      }),
    ).toEqual({ priority: "low" });
  });

  it("allows null dueDate", () => {
    expect(pickDefinedUpdatePayload({ dueDate: null })).toEqual({
      dueDate: null,
    });
  });
});
