/**
 * Pre-commit checks on staged files only.
 * - ESLint with --max-warnings=0 so warnings don't pile up silently.
 * - Prettier writes the fix and the result is re-staged automatically.
 * - Type-checking needs the whole project, so it runs on pre-push instead.
 */
export default {
  "*.{ts,tsx,mjs}": ["eslint --fix --max-warnings=0", "prettier --write"],
  "*.{json,css,yml,yaml}": ["prettier --write"],
  "messages/*.json": () => "vitest run tests/unit/i18n.test.ts", // every locale must have the same keys
};
