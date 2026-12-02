# API contract with the .NET backend

## 1. Generated types instead of hand-written ones

```
.NET (Swashbuckle / Microsoft.AspNetCore.OpenApi)
   └─ /swagger/v1/swagger.json
        └─ npm run api:generate  (openapi-typescript)
             └─ lib/api/schema.d.ts   ← committed, never edited by hand
                  └─ lib/api/client.ts (openapi-fetch): fully typed GET/POST/PATCH/DELETE
```

- In CI: regenerate against the backend's published spec and run
  `git diff --exit-code lib/api/schema.d.ts`. A breaking backend change fails the PR.
- In .NET: add `[ProducesResponseType]` for every status code so 422/404 bodies are typed too.
- Runtime validation still matters for data you don't control (Zod schemas in
  `features/*/types.ts`, `DetailedValidationError` in the axios layer).

## 2. One response envelope

`lib/api/envelope.ts`: `ApiResponse<T> = { success, data, message, errors?, meta?, traceId? }`.
Validation errors use ASP.NET `ValidationProblemDetails`, mapped onto form fields by
`lib/forms/server-errors.ts` (`"Skills[0].Name"` → `skills.0.name`).

## 3. Versioning

| Strategy | How | Used here |
|---|---|---|
| **Header** | `api-version: 1.0` (Asp.Versioning `HeaderApiVersionReader`) | ✅ sent by `lib/api/client.ts`, `lib/api/server.ts`, the BFF |
| URL segment | `/api/v2/users` | alternative for public APIs |
| Query string | `?api-version=2.0` | avoid: easy to forget |

Rules:
- Additive changes (new optional field, new endpoint) do **not** need a new version.
- Removing/renaming fields or changing meaning **does**: ship `2.0` beside `1.0`.
- .NET announces retirement with `Deprecation` and `Sunset` headers (RFC 8594);
  `lib/api/client.ts` logs a warning in development when it sees them.
- The frontend pins its version in one constant (`API_VERSION`) and migrates deliberately.

## 4. Working without the backend (MSW)

| Where | File | How to enable |
|---|---|---|
| Browser (dev, demos, Storybook) | `mocks/browser.ts` + `public/mockServiceWorker.js` | `NEXT_PUBLIC_API_MOCKING=enabled` (default in `.env.development`) |
| Next.js server (server actions, RSC) | `mocks/node.ts` started in `instrumentation.ts` | same variable |
| Vitest | `mocks/node.ts` started in `tests/setup.ts` | always |

`mocks/handlers.ts` implements the real contract (envelope, pagination, 422s, auth with
signed dev JWTs) and documents "magic inputs" that trigger edge cases (slow responses,
500s, MFA, duplicate names).

## 5. Two clients, one set of rules

| | `external_api/` (axios) | `lib/api/client.ts` (openapi-fetch) |
|---|---|---|
| Types | hand-written + Zod | generated from OpenAPI |
| Retries + circuit breaker | ✅ | (add as middleware if needed) |
| CSRF, correlation ID, api-version | ✅ | ✅ |
| 401 → single-flight refresh | ✅ | ✅ (shared `lib/auth/refresh-client.ts`) |

New features should prefer the generated client; the axios layer stays as the
reference implementation of resilience patterns.
