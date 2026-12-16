import { http, HttpResponse } from "msw";

/** Default API mocks shared by unit tests (and usable from Storybook). */
export const handlers = [
  http.get("*/api/notifications", () =>
    HttpResponse.json([{ id: "1", message: "Welcome!", read: false }]),
  ),
  http.get("*/api/health", () => HttpResponse.json({ status: "ok" })),
];
