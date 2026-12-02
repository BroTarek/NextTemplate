import type { StorybookConfig } from "@storybook/nextjs-vite";

/**
 * Storybook: the component catalogue.
 *   npm run storybook        → http://localhost:6006
 *   npm run build-storybook  → static site (deploy it, or let Chromatic host it)
 *
 * Every story is also:
 *  - an accessibility test (addon-a11y runs axe on each story),
 *  - a visual regression baseline (Chromatic / Percy snapshot each story).
 */
const config: StorybookConfig = {
  stories: ["../components/**/*.stories.@(ts|tsx)", "../docs/**/*.mdx"],
  addons: ["@storybook/addon-a11y"],
  framework: { name: "@storybook/nextjs-vite", options: {} },
  staticDirs: ["../public"],
};

export default config;
