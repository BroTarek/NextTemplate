import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { HttpError, HttpErrorType } from "../errors/HttpError";
import { err, matchResult, ok, toResult, type Result } from "./result";

describe("Result helpers", () => {
  it("ok and err build the two branches", () => {
    expect(ok(1)).toEqual({ success: true, data: 1 });
    expect(err("boom")).toEqual({ success: false, error: "boom" });
  });

  it("matchResult calls the handler for the branch it gets", () => {
    const show = (r: Result<number, string>) =>
      matchResult(r, { onSuccess: (n) => `got ${n}`, onError: (e) => `failed: ${e}` });

    expect(show(ok(2))).toBe("got 2");
    expect(show(err("nope"))).toBe("failed: nope");
  });

  it("toResult wraps a resolved promise as success", async () => {
    await expect(toResult(Promise.resolve("data"))).resolves.toEqual(ok("data"));
  });

  it("toResult turns a thrown HttpError into a user-friendly error", async () => {
    const result = await toResult(
      Promise.reject(new HttpError(HttpErrorType.NOT_FOUND, 404, "")),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.title).toBe("Not Found");
      expect(result.error.status).toBe(404);
    }
  });
});

describe("toResult with a mocked API (MSW)", () => {
  const getNotifications = () =>
    toResult(fetch("http://localhost/api/notifications").then((r) => r.json()));

  it("returns the mocked data", async () => {
    const result = await getNotifications();
    expect(result).toEqual(ok([{ id: "1", message: "Welcome!", read: false }]));
  });

  it("returns an error when the network fails", async () => {
    server.use(http.get("*/api/notifications", () => HttpResponse.error()));

    const result = await getNotifications();
    expect(result.success).toBe(false);
  });
});
