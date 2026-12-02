# 🧪 Comprehensive Frontend Testing Pipeline

This project implements the modern 3-layer front-end testing architecture:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          3-LAYER TESTING ARCHITECTURE                           │
├───────────────────┬──────────────────────────────────┬──────────────────────────┤
│ Layer             │ Primary Tool Combo               │ Responsibility           │
├───────────────────┼──────────────────────────────────┼──────────────────────────┤
│ 1. Data & API     │ Jest + MSW (Mock Service Worker) │ Network interception     │
│ 2. DOM & Component│ Jest + React Testing Library     │ User events & state logic│
│ 3. E2E & Visual   │ Playwright + Percy AI            │ User journey & visuals   │
└───────────────────┴──────────────────────────────────┴──────────────────────────┘
```

---

## 1. Data & API Mocking Layer (Jest + MSW)
* **Goal**: Test that the UI handles loading, success, 400 Bad Request, and 500 Server Errors properly without making real network calls.
* **Directory**: `tests/mocks/`
* **Test File**: `tests/unit/api-mocking.test.tsx`

---

## 2. Component & DOM Interaction Layer (Jest + RTL)
* **Goal**: Fast, headless DOM interaction testing inside `jsdom`. Tests user typing, button clicks, validation errors, and state changes.
* **Test File**: `tests/unit/auth-register.test.tsx`

---

## 3. End-to-End & Visual AI Layer (Playwright + Percy)
* **Goal**:
  * **Playwright**: Tests real browser flows (e.g. Edge Middleware authentication redirects, page transitions).
  * **Percy / Playwright Snapshots**: Captures pixel-perfect visual snapshots across desktop, tablet, and mobile breakpoints to prevent visual layout bugs.
* **Test Files**:
  * `tests/e2e/auth-flow.spec.ts`
  * `tests/visual/visual-regression.spec.ts`

---

## 🚀 Running Tests

### Unit & Integration Tests (Jest + RTL + MSW)
```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run test coverage report
npm run test:coverage
```

### End-to-End Tests (Playwright)
```bash
# Install Playwright browser binaries (first time only)
npx playwright install

# Run E2E tests across Chrome, Firefox, Safari, and Mobile
npm run test:e2e

# Run with interactive Playwright UI Mode
npx playwright test --ui
```

### Visual Regression Tests (Percy AI / Snapshots)
```bash
# Set your PERCY_TOKEN (from percy.io project settings)
export PERCY_TOKEN="your_percy_token_here"

# Run visual review tests
npm run test:visual

# Update Playwright baseline screenshots locally
npx playwright test tests/visual --update-snapshots
```
