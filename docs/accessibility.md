# Accessibility (WCAG 2.2 AA)

Target: **WCAG 2.2 level AA**, the level most procurement contracts and laws
(EU Accessibility Act, ADA, Section 508) refer to.

## How it is enforced

| Layer | Tool | Where |
|---|---|---|
| While coding | `eslint-plugin-jsx-a11y` (strict rules) | `eslint.config.mjs` |
| Components | Storybook a11y addon (axe on every story, fails on violations) | `.storybook/preview.tsx` |
| Unit/component tests | `vitest-axe` → `expect(await axe(container)).toHaveNoViolations()` | `tests/component/` |
| Whole pages | `@axe-core/playwright` on key routes, LTR and RTL | `tests/e2e/a11y.spec.ts` |
| Manual | Keyboard only + NVDA/VoiceOver pass before release | checklist below |

Automated tools catch roughly 30–40% of issues. The manual checklist matters.

## Building blocks in this repo

| Need | Use |
|---|---|
| Modal / confirmation | `components/ui/dialog.tsx`, `useConfirm()`: focus trap, Escape, focus restore |
| Announce changes (search results, saves, notifications) | `announce()` from `components/a11y/LiveAnnouncer.tsx` |
| Skip navigation | `components/a11y/SkipLink.tsx` + `id="main"` on every page |
| Loading states | `<LoadingRegion>` in `components/ui/skeleton.tsx` (`role="status"`, `aria-busy`) |
| Form errors | `aria-invalid` + `aria-describedby` pointing at the message; `role="alert"` for form-level errors |
| Current page in nav | `aria-current="page"` (Sidebar, Breadcrumbs) |
| Upload progress | `role="progressbar"` with `aria-valuenow` |
| Reduced motion | global rule in `app/globals.css` |

## Manual checklist (per feature)

**Keyboard**
- [ ] Everything works with Tab / Shift+Tab / Enter / Space / Escape / arrow keys
- [ ] Focus is always visible (never `outline: none` without a replacement)
- [ ] Tab order follows the visual order (also in RTL)
- [ ] Opening a dialog moves focus into it; closing returns focus to the trigger
- [ ] No keyboard traps (except the intentional one inside an open modal)

**Screen reader**
- [ ] Each page has one `<h1>`; headings don't skip levels
- [ ] Every input has a visible `<label>` (placeholder is not a label)
- [ ] Icon-only buttons have `aria-label`; decorative icons have `aria-hidden`
- [ ] Errors, toasts and async results are announced
- [ ] Images have meaningful `alt` (or `alt=""` if decorative)

**Visual**
- [ ] Text contrast ≥ 4.5:1 (3:1 for large text and UI borders), in both themes
- [ ] Information is never conveyed by colour alone (add an icon or text)
- [ ] Page works at 200% zoom and at 320px width without horizontal scroll (1.4.10)
- [ ] Touch targets ≥ 24×24 px (2.5.8, new in 2.2)

**WCAG 2.2 additions**
- [ ] 2.4.11 Focus not obscured: sticky header/toasts never cover the focused element
- [ ] 2.5.7 Dragging: drag-and-drop (uploads, reordering) has a click alternative
- [ ] 3.3.7 Redundant entry: don't ask for the same info twice in a flow (wizard forms)
- [ ] 3.3.8 Accessible authentication: no cognitive tests; allow paste and password managers
