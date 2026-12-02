import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/node";
import { UsersTable } from "@/features/users/UsersTable";
import { makeSession, renderWithProviders } from "../test-utils";

/**
 * Integration: real hooks, real axios client, real query cache; only the
 * network is fake (MSW serves mocks/handlers.ts, the same as in the browser).
 */
describe("UsersTable", () => {
  it("loads the page described by the URL (?q=ali)", async () => {
    renderWithProviders(<UsersTable />, { searchParams: "?q=ali&pageSize=10" });
    const rows = await screen.findAllByRole("link", { name: /ali/i });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThanOrEqual(10);
  });

  it("hides delete buttons from managers and shows them to admins", async () => {
    const { unmount } = renderWithProviders(<UsersTable />, { session: makeSession("manager") });
    await screen.findAllByRole("link");
    expect(screen.queryByRole("button", { name: /^Delete/ })).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<UsersTable />, { session: makeSession("admin") });
    await screen.findAllByRole("link");
    expect(screen.getAllByRole("button", { name: /^Delete/ }).length).toBeGreaterThan(0);
  });

  it("deletes optimistically after confirmation", async () => {
    renderWithProviders(<UsersTable />, { session: makeSession("admin"), searchParams: "?pageSize=10" });
    const firstLink = (await screen.findAllByRole("link"))[0]!;
    const name = firstLink.textContent!;

    await userEvent.click(screen.getAllByRole("button", { name: /^Delete/ })[0]!);
    const dialog = await screen.findByRole("alertdialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirm" }));

    // Gone immediately, before any API call (the DELETE is sent when the undo toast closes).
    await waitFor(() => expect(screen.queryByRole("link", { name })).not.toBeInTheDocument());
  });

  it("shows the empty state when the API returns nothing", async () => {
    server.use(
      http.get("*/users", () =>
        HttpResponse.json({ success: true, data: [], meta: { page: 1, pageSize: 25, totalCount: 0, totalPages: 0 } }),
      ),
    );
    renderWithProviders(<UsersTable />);
    expect(await screen.findByText("No users")).toBeInTheDocument();
  });
});
