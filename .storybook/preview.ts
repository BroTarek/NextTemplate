import type { Preview } from "@storybook/nextjs-vite";
import "../app/globals.css";

const preview: Preview = {
  parameters: {
    // Fail story tests (test-runner / Chromatic) on accessibility violations.
    a11y: { test: "error" },
  },
};

export default preview;
