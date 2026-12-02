import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Can } from "@/components/auth/Can";
import { Dialog } from "@/components/ui/dialog";
import { makeSession, renderWithProviders } from "../test-utils";

describe("<Can>", () => {
  const ui = (
    <Can I="delete" a="users" fallback={<span>no access</span>}>
      <button type="button">Delete user</button>
    </Can>
  );

  it("hides the action from a manager (no users:delete)", () => {
    renderWithProviders(ui, { session: makeSession("manager") });
    expect(screen.queryByRole("button", { name: "Delete user" })).not.toBeInTheDocument();
    expect(screen.getByText("no access")).toBeInTheDocument();
  });

  it("shows it to an admin", () => {
    renderWithProviders(ui, { session: makeSession("admin") });
    expect(screen.getByRole("button", { name: "Delete user" })).toBeInTheDocument();
  });

  it("shows nothing to signed-out visitors", () => {
    renderWithProviders(ui, { session: null });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("<Dialog>", () => {
  it("is an accessible, named modal dialog", async () => {
    const { container } = renderWithProviders(
      <Dialog open onClose={() => {}} title="Edit profile" description="Update your details">
        <label htmlFor="n">Name</label>
        <input id="n" />
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Edit profile" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Update your details");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("closes on Escape (the native 'cancel' event)", () => {
    const onClose = vi.fn();
    renderWithProviders(<Dialog open onClose={onClose} title="Confirm" />);
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
