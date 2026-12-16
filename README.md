# ts-strict-starter

A TypeScript baseline tuned so agents (and people) can change code without breaking it.

```sh
nvm use        # Node 22
npm install
npm run check  # the one command that defines "done"
```

What's enforced:

- **Types:** `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature`, and more (see `tsconfig.json`).
- **Lint:** typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`, exhaustive
  switches, no non-null assertions, zero warnings allowed.
- **Format:** Prettier, checked in CI.
- **Tests:** Vitest with coverage thresholds that fail the run.
- **CI:** GitHub Actions runs `npm run check` and `npm run build` on every PR.

Turn on branch protection for `main` and require the `CI / check` status, so nothing merges
without passing.

See `CLAUDE.md` for the rules agents follow in this repo.
