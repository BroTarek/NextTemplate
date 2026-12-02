import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { fileURLToPath } from "node:url";

/**
 * Vitest replaces Jest:
 *  - native ESM + TypeScript (no ts-node/babel transforms, no next/jest),
 *  - works with MSW v2 out of the box (Jest + jsdom could not resolve "msw/node",
 *    which is why the previous suites crashed before running a single test),
 *  - Jest-compatible API (describe/it/expect/vi).
 */
export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  resolve: {
    alias: {
      // "server-only" throws outside React Server Components; tests import
      // server modules (rate limiter, session helpers) directly.
      "server-only": fileURLToPath(new URL("./tests/stubs/empty.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/{unit,component,integration}/**/*.test.{ts,tsx}"],
    css: false,
    coverage: {
      provider: "v8",
      include: ["lib/**", "external_api/**", "features/**", "components/**"],
      exclude: ["**/*.stories.tsx", "lib/api/schema.d.ts"],
      thresholds: { lines: 70, functions: 70, branches: 60 },
    },
  },
});
