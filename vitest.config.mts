import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next", "e2e", "storybook-static"],
    coverage: {
      provider: "v8",
      // json-summary + json are what vitest-coverage-report-action reads.
      reporter: ["text", "json-summary", "json", "html"],
      reportOnFailure: true,
      include: ["app/**", "components/**", "external_api/**", "real_time/**", "handelingAuth/**"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.stories.tsx", "**/*.md"],
    },
  },
});
