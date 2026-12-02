# Enterprise frontend notebook: topic index

Every topic below has runnable-style code in this branch (`enterprise-gaps`), commented to
explain *why*, plus a short guide in `docs/`. Status after this branch: all items ✅.

## 1. Forms
| Item | Where |
|---|---|
| RHF + Zod, one schema shared by client and server action | `components/components/custom/Forms/V4/{schema,actions}.ts`, `app/[locale]/(dashboard)/fields/schema.ts` |
| Server action actually runs on the server (`'use client'` → `'use server'`) | `Forms/V4/actions.ts` |
| .NET 422 `ValidationProblemDetails` shown on the matching fields | `lib/forms/server-errors.ts`, `Forms/V4/V4WizardForm.tsx`, `components/forms/CreateFieldForm.tsx`, `fields/FieldsServerForm.tsx` |
| Multi-step wizard, field arrays, dependent fields | `Forms/V3`, `Forms/V4` (existing) + jump-to-step-with-error |
| File upload: real progress, cancel, retry, presigned URLs | `lib/upload/presigned-upload.ts`, `app/api/upload/presign/route.ts`, `FileUploadWithPreview.tsx` |

## 2. Routing and rendering
| Item | Where |
|---|---|
| `loading` / `error` / `not-found` / `forbidden` / `global-error` | `app/`, `app/[locale]/(dashboard)/{error.tsx,dashboard/loading.tsx}` |
| Suspense streaming, one boundary per widget | `app/[locale]/(dashboard)/dashboard/page.tsx`, `features/dashboard/widgets.tsx` |
| Parallel + intercepting routes (modal with its own URL) | `app/[locale]/(dashboard)/@modal/(.)users/[id]`, `users/[id]` |
| Route protection with roles in `proxy.ts` | `proxy.ts`, `lib/auth/config.ts` (`PROTECTED_ROUTES`) |
| `use cache`, `cacheLife`, `cacheTag`, `updateTag`, PPR | `lib/data/fields.ts`, `fields/actions.ts`, `next.config.ts` |
| Guide | `docs/rendering-and-caching.md` |

## 3. Auth lifecycle
| Item | Where |
|---|---|
| Login, logout, MFA | `lib/auth/actions.ts`, `app/[locale]/(auth)/{login,mfa}` |
| Silent refresh + many simultaneous 401s (single flight, rotation) | `lib/auth/refresh-client.ts`, `app/api/auth/refresh/route.ts`, axios + openapi-fetch interceptors |
| Session in server vs client components | `lib/auth/session.ts`, `components/auth/SessionProvider.tsx` |
| CSRF, SameSite, session expiry | `lib/security/csrf.ts`, `lib/auth/config.ts` |
| SSO / OAuth (OIDC + PKCE, Entra ID) | `lib/auth/oidc.ts`, `app/api/auth/sso/{start,callback}` |
| `<Can>` permission-aware UI + RBAC/ABAC restored | `components/auth/Can.tsx`, `lib/authz/` |
| Tokens never reach JS (BFF) | `app/api/bff/[...path]/route.ts` |
| Guide | `docs/auth.md` |

## 4. State management
| Item | Where |
|---|---|
| Which state goes where | `docs/state-management.md` |
| URL state (`nuqs`) for the table | `features/users/search-params.ts`, `features/users/UsersTable.tsx` |
| Client state (Zustand) | `stores/ui-store.ts` |
| Optimistic updates + rollback (TanStack and React 19 `useOptimistic`) | `features/users/hooks.ts`, `features/users/FavoriteButton.tsx` |
| Per-request QueryClient + server prefetch / hydration | `external_api/queryClient.ts`, `app/[locale]/(dashboard)/users/page.tsx` |

## 5. API contract with .NET
| Item | Where |
|---|---|
| OpenAPI → TypeScript, typed client | `npm run api:generate`, `lib/api/schema.d.ts`, `lib/api/client.ts` |
| `ApiResponse<T>` envelope, versioning (`api-version`, Sunset) | `lib/api/envelope.ts`, `lib/api/server.ts`, `docs/api-contract.md` |
| MSW in browser, Next server and tests | `mocks/`, `components/dev/MSWProvider.tsx`, `instrumentation.ts` |

## 6. Testing
| Item | Where |
|---|---|
| Unit tests (Vitest) of real logic | `tests/unit/` |
| Component tests (RTL) + axe | `tests/component/` |
| API mocking in tests | `tests/setup.ts` + `mocks/node.ts`, `tests/integration/` |
| Playwright, log in once and reuse the session | `playwright.config.ts`, `tests/e2e/auth.setup.ts` |
| Accessibility (axe) + Storybook a11y | `tests/e2e/a11y.spec.ts`, `.storybook/` |
| Guide | `tests/README.md` |

## 7. Design system and UI architecture
| Item | Where |
|---|---|
| Tokens, dark mode toggle | `app/globals.css`, `components/theme/` |
| Storybook | `.storybook/`, `components/**/*.stories.tsx` |
| Toasts, confirm dialogs, empty/loading states, skeletons | `components/ui/{toast,confirm-dialog,dialog,empty-state,skeleton}.tsx` |
| Sidebar, breadcrumbs, ⌘K command palette | `components/layout/` |

## 8. Internationalisation
| Item | Where |
|---|---|
| next-intl, plurals, dates/numbers/currencies | `i18n/`, `messages/`, `lib/i18n/format.ts`, `components/i18n/FormattingShowcase.tsx` |
| RTL with logical properties (101 classes converted) | all components, `docs/i18n-rtl.md`, ESLint rule |
| Time zones: store UTC, show local | `lib/i18n/timezone.ts`, `components/i18n/TimeZoneSync.tsx` |

## 9. Accessibility
| Item | Where |
|---|---|
| Keyboard, focus management in modals | `components/ui/dialog.tsx`, legacy `Modal.tsx` fixed |
| `aria-live` (notifications, results, saves) | `components/a11y/LiveAnnouncer.tsx`, `components/Notifications.tsx` |
| Skip link, WCAG 2.2 AA checklist, audits | `components/a11y/SkipLink.tsx`, `docs/accessibility.md`, axe tests |

## 10. Performance
| Item | Where |
|---|---|
| `next/dynamic` for heavy components | `components/lazy/index.tsx`, `features/dashboard/charts/lazy.tsx` |
| Virtualization, infinite scroll | `components/tanstack-table/virtualized-table.tsx`, `features/users/{useInfiniteUsers.ts,UserDirectory.tsx}` |
| React Compiler, bundle analysis, Web Vitals | `next.config.ts`, `npm run analyze`, `components/perf/WebVitals.tsx`, `docs/performance.md` |

## 11. Observability
| Item | Where |
|---|---|
| Sentry v10 working with Next 16, connected to query errors | `instrumentation*.ts`, `sentry.*.config.ts`, `external_api/queryClient.ts` |
| Section-level error boundaries | `components/errors/SectionErrorBoundary.tsx` |
| Structured logging + correlation ID to .NET | `lib/observability/{logger,correlation}.ts`, `proxy.ts`, BFF, axios |
| Product analytics | `lib/analytics/`, `components/analytics/AnalyticsProvider.tsx` |
| Guide | `docs/observability.md` |

## 12. Security hardening
| Item | Where |
|---|---|
| CSP with nonces + security headers | `lib/security/csp.ts`, `proxy.ts`, `next.config.ts` |
| XSS: sanitisation, safe URLs (markdown editor fixed) | `lib/security/sanitize.ts`, `MarkdownEditor.tsx` |
| `server-only`, env validation | `lib/**/server.ts`, `env.ts` |
| Rate-limited server actions | `lib/security/rate-limit.ts` (login, MFA, forms, uploads) |

## 13. Delivery
| Item | Where |
|---|---|
| Docker standalone, health checks | `Dockerfile`, `docker-compose.yml`, `app/api/health/route.ts` |
| Feature flags + gradual rollout | `lib/flags/` |
| Per-environment configuration | `.env.*`, `env.ts`, `docs/deployment.md` |

## 14. Specialised topics
| Item | Where |
|---|---|
| PWA + offline | `app/manifest.ts`, `public/sw.js`, `components/pwa/`, `app/[locale]/offline` |
| Multi-tenancy | `lib/tenant/`, `proxy.ts` |
| Audit trail UI | `features/audit/`, `app/[locale]/(dashboard)/audit` |
| CSV / Excel / PDF export | `lib/export/`, `components/export/ExportMenu.tsx` |
| Charts and dashboards | `features/dashboard/charts/`, `app/[locale]/(dashboard)/dashboard` |

## 15. Abuse protection
| Item | Where |
|---|---|
| CAPTCHA (Cloudflare Turnstile) on login, register, forgot/reset password | `lib/security/turnstile.ts`, `components/security/Turnstile.tsx`, `lib/auth/actions.ts` |
| Register / forgot / reset password flows (no account enumeration) | `app/[locale]/(auth)/{register,forgot-password,reset-password}` |
| Trusted Types (report-only → enforce) | `lib/security/trusted-types.ts`, `proxy.ts`, `instrumentation-client.ts` |
| Subresource Integrity for third-party scripts | `components/security/ExternalScript.tsx`, ESLint rule |
| Guide | `docs/security.md` |

## 16. SEO and sharing
| Item | Where |
|---|---|
| `robots.ts`, `sitemap.ts` (hreflang alternates) | `app/robots.ts`, `app/sitemap.ts` |
| canonical + hreflang + x-default, Open Graph, Twitter | `lib/seo/metadata.ts`, `app/[locale]/layout.tsx` |
| Generated OG images (Arabic-capable) | `app/[locale]/opengraph-image.tsx` |
| JSON-LD structured data | `components/seo/JsonLd.tsx` |
| Guide | `docs/seo.md` |

## 17. Code quality
| Item | Where |
|---|---|
| Prettier (+ Tailwind class order), EditorConfig | `.prettierrc.json`, `.editorconfig` |
| husky + lint-staged + commitlint | `.husky/`, `.lintstagedrc.mjs`, `commitlint.config.mjs` |
| Strict TypeScript (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`…) | `tsconfig.json` |
| Import boundaries + no server modules in client code | `eslint.config.mjs` (eslint-plugin-boundaries) |
| Browser support policy | `package.json` → `browserslist`, `.unsupported-browser` notice |
| Guide | `docs/code-quality.md` |

## 18. Privacy and compliance
| Item | Where |
|---|---|
| Granular consent (analytics vs replays) that really gates the tools | `lib/privacy/`, `components/privacy/ConsentManager.tsx` |
| Download my data / delete my account | `/settings/privacy`, `app/api/me/export/route.ts`, `lib/privacy/actions.ts` |
| Privacy policy, accessibility statement, footer links | `app/[locale]/(legal)/`, `components/legal/LegalFooter.tsx` |
| PII kept out of logs | `lib/privacy/pii.ts` |
| Guide (GDPR + Egypt PDPL) | `docs/privacy.md` |

## Not in this branch

- **CI / GitHub Actions** (intentionally left out; see the CI list discussed separately).
- **`package-lock.json`** was not regenerated: run `npm install` once.
