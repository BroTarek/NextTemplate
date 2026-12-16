import { describe, expect, it } from "vitest";
import { contactSchema, toFieldErrors } from "./contactSchema";

const valid = {
  name: "Zoë",
  email: "zoe@example.com",
  topic: "support",
  message: "Hello, I need some help.",
  consent: true,
};

describe("contactSchema", () => {
  it("accepts valid input and trims strings", () => {
    const result = contactSchema.safeParse({ ...valid, name: "  Zoë  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Zoë");
  });

  it("accepts the exact length boundaries", () => {
    expect(contactSchema.safeParse({ ...valid, name: "ab" }).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, name: "a".repeat(80) }).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(1000) }).success).toBe(true);
  });

  it.each([
    ["name", { name: " " }, "Name must be at least 2 characters"],
    ["name", { name: "a".repeat(81) }, "Name must be at most 80 characters"],
    ["email", { email: "a@b" }, "Enter a valid email address"],
    ["topic", { topic: "other" }, "Choose a topic"],
    ["message", { message: "short" }, "Message must be at least 10 characters"],
    ["consent", { consent: false }, "You must agree before sending"],
  ] as const)("rejects an invalid %s with a field message", (field, patch, message) => {
    const result = contactSchema.safeParse({ ...valid, ...patch });
    expect(result.success).toBe(false);
    if (!result.success) expect(toFieldErrors(result.error)[field]).toBe(message);
  });
});
