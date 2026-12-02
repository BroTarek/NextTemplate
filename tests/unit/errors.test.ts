// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { getUserFriendlyError } from "@/external_api/utils/getUserFriendlyError";
import { matchResult, toResult } from "@/external_api/utils/result";
import { HttpError, HttpErrorType } from "@/external_api/errors/HttpError";
import { NetworkError, NetworkErrorType } from "@/external_api/errors/NetworkError";
import { applyServerErrors, dotnetPathToFieldPath, extractServerErrors } from "@/lib/forms/server-errors";
import { ApiEnvelopeError } from "@/lib/api/envelope";

describe("getUserFriendlyError", () => {
  it("maps 401 to a login prompt", () => {
    const e = getUserFriendlyError(new HttpError(HttpErrorType.UNAUTHORIZED, 401, ""));
    expect(e).toMatchObject({ title: "Session Expired", actionType: "login", status: 401 });
  });

  it("maps offline errors to a network hint", () => {
    const e = getUserFriendlyError(new NetworkError(NetworkErrorType.NO_INTERNET, "offline"));
    expect(e).toMatchObject({ title: "No Internet Connection", actionType: "check_network" });
  });

  it("never throws on unknown values", () => {
    expect(getUserFriendlyError("weird").title).toBe("Unexpected Error");
    expect(getUserFriendlyError(undefined).title).toBe("Unexpected Error");
  });
});

describe("Result helpers", () => {
  it("wraps success", async () => {
    expect(await toResult(Promise.resolve(42))).toEqual({ success: true, data: 42 });
  });

  it("wraps failures into a user-friendly error instead of throwing", async () => {
    const result = await toResult(Promise.reject(new HttpError(HttpErrorType.FORBIDDEN, 403, "no")));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.title).toBe("Access Denied");
  });

  it("matchResult picks the right branch", async () => {
    const result = await toResult(Promise.resolve("Sara"));
    expect(matchResult(result, { onSuccess: (n) => `hi ${n}`, onError: () => "no" })).toBe("hi Sara");
  });
});

describe("server validation errors → form fields", () => {
  it.each([
    ["Email", "email"],
    ["Skills[0].Name", "skills.0.name"],
    ["Address.ZipCode", "address.zipCode"],
    ["Items[12].Tags[3]", "items.12.tags.3"],
  ])("%s → %s", (input, expected) => {
    expect(dotnetPathToFieldPath(input)).toBe(expected);
  });

  it("sets field errors, collects form-level ones, focuses only the first field", () => {
    const setError = vi.fn();
    const result = applyServerErrors(setError, {
      Email: ["Email already in use"],
      "Skills[0].Name": ["Unknown skill"],
      "": ["Applications are closed"],
    });

    expect(result.applied).toEqual(["email", "skills.0.name"]);
    expect(setError).toHaveBeenCalledWith("email", { type: "server", message: "Email already in use" }, { shouldFocus: true });
    expect(setError).toHaveBeenCalledWith("skills.0.name", { type: "server", message: "Unknown skill" }, { shouldFocus: false });
    expect(setError).toHaveBeenCalledWith("root.serverError", { type: "server", message: "Applications are closed" });
  });

  it("routes errors for fields the form does not have to the form-level message", () => {
    const setError = vi.fn();
    const result = applyServerErrors(setError, { TenantId: ["Invalid tenant"] }, { knownFields: ["name"] });
    expect(result.formErrors).toEqual(["Invalid tenant"]);
  });

  it("extracts errors from both client error types", () => {
    const errors = { Name: ["Taken"] };
    expect(extractServerErrors(new ApiEnvelopeError(422, "Invalid", errors))).toEqual(errors);
    expect(extractServerErrors(new HttpError(HttpErrorType.UNPROCESSABLE_ENTITY, 422, "x", { errors }))).toEqual(errors);
    expect(extractServerErrors(new HttpError(HttpErrorType.INTERNAL_SERVER_ERROR, 500, "x"))).toBeUndefined();
  });
});
