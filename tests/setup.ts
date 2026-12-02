import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";

// There is no Next.js app router in jsdom: give components the hooks they use.
// Tests can override per case with vi.mocked(useRouter).mockReturnValue(...).
vi.mock("next/navigation", () => {
  const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() };
  return {
    useRouter: () => router,
    usePathname: () => "/users",
    useParams: () => ({ locale: "en" }),
    useSearchParams: () => new URLSearchParams(),
    redirect: vi.fn(),
    notFound: vi.fn(),
    forbidden: vi.fn(),
  };
});
import { cleanup } from "@testing-library/react";
import * as matchers from "vitest-axe/matchers";
import { server } from "@/mocks/node";

// expect(await axe(container)).toHaveNoViolations()
expect.extend(matchers);

// Same handlers as the browser mock (mocks/handlers.ts). Unknown requests fail
// loudly so a test never silently hits a real network.
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());

// jsdom does not implement <dialog>.showModal(); give it the minimum behaviour.
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}
