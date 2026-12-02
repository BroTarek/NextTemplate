import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/** MSW for Node: Vitest (tests/setup.ts) and server-side code during local development. */
export const server = setupServer(...handlers);
