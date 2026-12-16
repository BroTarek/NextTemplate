# Working in this repo (for agents and humans)

## Definition of done

Run `npm run check` and make it pass before calling a task finished. It runs, in order:
typecheck → lint (zero warnings) → format check → tests with coverage thresholds.

## Rules

- Never weaken the guardrails to make a change pass: don't edit `tsconfig.json`,
  `eslint.config.js`, or coverage thresholds, and don't add `any`, `as unknown as`,
  `!` non-null assertions, `@ts-ignore`, or `eslint-disable` without asking.
- `@ts-expect-error` is allowed only with a description of why.
- Don't change an existing test's expectations to make it pass. If behavior should
  change, say so explicitly in your summary.
- Every new module in `src/` gets a sibling `*.test.ts`. Test behavior through the
  public API, not internals.
- Model states as discriminated unions and handle them with exhaustive `switch`.
- Return expected failures as `Result` (see `src/result.ts`); throw only for bugs.
- Use branded types for IDs and validated strings; parse at the boundary.
- Imports use the `.js` extension (NodeNext resolution) and `import type` for types.

## Commands

- `npm run typecheck` · `npm run lint` · `npm run lint:fix` · `npm run format`
- `npm test` · `npm run coverage` · `npm run build`
