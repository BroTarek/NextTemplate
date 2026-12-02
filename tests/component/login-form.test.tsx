import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "@/app/[locale]/(auth)/login/LoginForm";
import { loginAction } from "@/lib/auth/actions";
import { renderWithProviders } from "../test-utils";

// The real action calls .NET and sets cookies; here we only test the form's
// behaviour for each possible result the action can return.
vi.mock("@/lib/auth/actions", () => ({ loginAction: vi.fn() }));

describe("LoginForm", () => {
  it("shows field errors from the server next to the right input", async () => {
    vi.mocked(loginAction).mockResolvedValue({ fieldErrors: { email: ["Enter a valid email"] }, values: { email: "nope" } });
    renderWithProviders(<LoginForm />, { session: null });

    await userEvent.type(screen.getByLabelText("Email"), "nope");
    await userEvent.type(screen.getByLabelText("Password"), "secret");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    const email = await screen.findByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter a valid email");
    expect(email).toHaveValue("nope"); // value kept after the round trip
  });

  it("announces form-level errors with role=alert", async () => {
    vi.mocked(loginAction).mockResolvedValue({ error: "Email or password is incorrect." });
    renderWithProviders(<LoginForm />, { session: null });

    await userEvent.type(screen.getByLabelText("Email"), "a@b.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect.");
  });

  it("offers SSO with the callback URL preserved", () => {
    renderWithProviders(<LoginForm callbackUrl="/users?page=2" />, { session: null });
    expect(screen.getByRole("link", { name: "Sign in with Microsoft" })).toHaveAttribute(
      "href",
      "/api/auth/sso/start?callbackUrl=%2Fusers%3Fpage%3D2",
    );
  });
});
