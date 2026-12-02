import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import prettier from "eslint-config-prettier/flat";

/** Modules that must only run on the server (they also import "server-only"). */
const SERVER_ONLY_MODULES = [
  "@/lib/api/server",
  "@/lib/auth/session",
  "@/lib/auth/tokens",
  "@/lib/auth/oidc",
  "@/lib/security/rate-limit",
  "@/lib/security/turnstile",
  "@/lib/privacy/pii",
  "@/lib/privacy/server",
  "@/lib/flags/server",
  "@/lib/tenant/server",
  "@/lib/data/*",
  "@/features/*/server",
  "@/features/*/data",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // ── Architecture: who may import whom ─────────────────────────────────────
  //
  //   app ──▶ features ──▶ components ──▶ lib ◀──▶ external_api
  //    │         │             │           ▲
  //    └─────────┴─────────────┴──▶ stores, i18n
  //
  // Lower layers never import higher ones, and features never import each other
  // (shared code moves down into components/ or lib/). This keeps features
  // deletable and stops "everything imports everything" spaghetti.
  {
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { alwaysTryTypes: true } },
      "boundaries/include": ["app/**/*", "features/**/*", "components/**/*", "lib/**/*", "external_api/**/*", "stores/**/*", "i18n/**/*"],
      "boundaries/elements": [
        { type: "app", pattern: "app/**" , mode: "full" },
        { type: "feature", pattern: "features/*", capture: ["feature"] },
        { type: "components", pattern: "components/**", mode: "full" },
        { type: "lib", pattern: "lib/**", mode: "full" },
        { type: "external_api", pattern: "external_api/**", mode: "full" },
        { type: "stores", pattern: "stores/**", mode: "full" },
        { type: "i18n", pattern: "i18n/**", mode: "full" },
      ],
    },
    rules: {
      "boundaries/element-types": [
        "error",
        {
          default: "disallow",
          message: "${file.type} must not import ${dependency.type} (see eslint.config.mjs → Architecture)",
          rules: [
            { from: "app", allow: ["app", "feature", "components", "lib", "external_api", "stores", "i18n"] },
            // A feature may use its own files and the shared layers, never another feature.
            { from: "feature", allow: [["feature", { feature: "${from.feature}" }], "components", "lib", "external_api", "stores", "i18n"] },
            { from: "components", allow: ["components", "lib", "external_api", "stores", "i18n"] },
            { from: "lib", allow: ["lib", "external_api", "i18n"] },
            { from: "external_api", allow: ["external_api", "lib"] },
            { from: "stores", allow: ["lib"] },
            { from: "i18n", allow: ["i18n", "lib"] },
          ],
        },
      ],
    },
  },

  // ── Client code must not import server-only modules ───────────────────────
  // The "server-only" package already breaks the build if this happens; the
  // lint rule reports it in the editor, with the reason, before you build.
  {
    files: ["components/**/*.{ts,tsx}", "stores/**/*.ts", "features/**/hooks.ts", "features/**/*Table.tsx", "features/**/*Button.tsx", "features/**/*Directory.tsx"],
    ignores: ["**/actions.ts"], // "use server" files are server code even inside components/
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: SERVER_ONLY_MODULES,
              message: "Server-only module: call it from a server component, a server action (actions.ts) or a route handler.",
            },
          ],
        },
      ],
    },
  },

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

      // ── TypeScript hygiene ──
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "warn", // allowed, but each `!` should be justified

      "no-restricted-syntax": [
        "warn",
        {
          // Logical properties only: physical ones break the Arabic RTL layout.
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

  // Formatting is Prettier's job: turn off every ESLint rule that would fight it. Must be last.
  prettier,

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "storybook-static/**",
    "coverage/**",
    "public/mockServiceWorker.js",
    "public/sw.js",
    "lib/api/schema.d.ts", // generated
    // Reference notes / copied experiments (also excluded from tsconfig)
    "handelingAuth/**",
    "fetchingDataInNext/**",
    "external_api/hybridApproach/**",
    "components/components/custom/Forms/V1/**",
    "components/components/custom/Forms/V2/**",
    "components/components/custom/Forms/V3/**",
    "components/components/custom/TwitchChat/**",
  ]),
]);

export default eslintConfig;
