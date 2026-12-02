import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // eslint-config-next already loads jsx-a11y but enables only a few rules.
    // These catch the most common accessibility bugs at write time.
    rules: {
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-is-valid": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-role": "error",
      "jsx-a11y/click-events-have-key-events": "error",
      "jsx-a11y/control-has-associated-label": "warn",
      "jsx-a11y/heading-has-content": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/label-has-associated-control": "error",
      "jsx-a11y/no-autofocus": ["warn", { ignoreNonDOM: true }],
      "jsx-a11y/no-noninteractive-element-interactions": "warn",
      "jsx-a11y/no-static-element-interactions": "error",
      "jsx-a11y/role-has-required-aria-props": "error",
      // Logical properties only: physical ones break the Arabic RTL layout.
      "no-restricted-syntax": [
        "warn",
        {
          selector: "JSXAttribute[name.name='className'] Literal[value=/(^|\\s)-?(ml|mr|pl|pr)-\\d|(^|\\s)(left|right)-\\d|text-(left|right)(\\s|$)/]",
          message: "Use logical classes (ms-/me-/ps-/pe-/start-/end-/text-start) so the layout mirrors in RTL.",
        },
        {
          // Subresource Integrity: third-party scripts must be pinned (components/security/ExternalScript.tsx).
          selector:
            "JSXOpeningElement[name.name=/^(script|Script)$/]:has(JSXAttribute[name.name='src'][value.value=/^(https?:)?\\/\\//]):not(:has(JSXAttribute[name.name='integrity']))",
          message: "Third-party <script> without `integrity`: use <ExternalScript> with an SRI hash and a pinned version.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "storybook-static/**", "public/mockServiceWorker.js"]),
]);

export default eslintConfig;
