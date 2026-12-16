import { describe, expect, it } from "vitest";
import { describeStatus, parseOrderId } from "./order.js";

describe("parseOrderId", () => {
  it("accepts a well-formed id", () => {
    const result = parseOrderId("ord_ab12cd34");
    expect(result).toEqual({ ok: true, value: "ord_ab12cd34" });
  });

  it.each(["", "ord_", "ORD_ab12cd34", "ord_ab12cd345", "xyz_ab12cd34"])("rejects %j", (raw) => {
    expect(parseOrderId(raw)).toEqual({ ok: false, error: "invalid-id" });
  });
});

describe("describeStatus", () => {
  it("describes every status", () => {
    expect(describeStatus({ kind: "draft" })).toBe("Draft");
    expect(
      describeStatus({ kind: "submitted", submittedAt: new Date("2026-01-01T00:00:00Z") }),
    ).toBe("Submitted at 2026-01-01T00:00:00.000Z");
    expect(describeStatus({ kind: "approved", approvedBy: "sam" })).toBe("Approved by sam");
    expect(describeStatus({ kind: "cancelled", reason: "dup" })).toBe("Cancelled: dup");
  });
});
