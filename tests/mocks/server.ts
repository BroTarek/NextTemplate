import { setupServer } from "msw/node";
import { handlers } from "./handlers";

// Configure Mock Service Worker server for Node.js (Jest) test environment
export const server = setupServer(...handlers);
