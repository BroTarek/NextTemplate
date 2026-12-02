# Authentication and authorization

```
Browser ──form──▶ loginAction (server action) ──▶ .NET /auth/login
   │                     │  rate limit, Zod, 422 → field errors
   │                     ├─ mfaRequired → mfa_ticket cookie → /mfa → verifyMfaAction
   │                     └─ tokens → httpOnly cookies (lib/auth/tokens.ts)
   │
   ├──page request──▶ proxy.ts: verify JWT (jose) → role check → 403 rewrite
   │                     └─ expired + has_session → /api/auth/refresh?redirect=…
   │
   └──fetch /api/bff/**──▶ BFF route: CSRF check, attach Bearer token ──▶ .NET
                             └─ 401 → refresh-client.ts (single flight) → retry once
```

| Topic | File |
|---|---|
| Cookie names, flags, protected routes, open-redirect guard | `lib/auth/config.ts` |
| JWT verification (RS256 JWKS or HS256) and .NET claim mapping | `lib/auth/jwt.ts` |
| Reading the session on the server (`getSession`, `requireRole`) | `lib/auth/session.ts` |
| Reading the session on the client (`useSession`) | `components/auth/SessionProvider.tsx` |
| Login, MFA, logout server actions | `lib/auth/actions.ts` |
| Login and MFA pages | `app/[locale]/(auth)/` |
| Silent refresh with rotation, single flight | `lib/auth/refresh-client.ts`, `app/api/auth/refresh/route.ts` |
| SSO (OIDC + PKCE, e.g. Entra ID) | `lib/auth/oidc.ts`, `app/api/auth/sso/*` |
| Route protection + roles | `proxy.ts` |
| CSRF | `lib/security/csrf.ts` |
| RBAC + ABAC | `lib/authz/` |
| Permission-aware UI | `components/auth/Can.tsx` |
| 403 page | `app/forbidden.tsx`, `components/auth/ForbiddenView.tsx` |

## Rules

1. Tokens live only in httpOnly cookies. JavaScript never reads them.
2. `proxy.ts` and `<Can>` are conveniences. **Every server action, route handler
   and .NET endpoint checks permissions again.**
3. Same error message for unknown email and wrong password.
4. Refresh tokens rotate; reuse of an old one revokes the whole session (done in .NET).
5. `callbackUrl` is always passed through `safeCallbackUrl()` (no open redirects).

## Expected .NET endpoints

| Endpoint | Body | Returns (`ApiResponse<T>.data`) |
|---|---|---|
| `POST /auth/login` | `{ email, password }` | `{ accessToken, refreshToken, expiresIn }` or `{ mfaRequired: true, mfaTicket }` |
| `POST /auth/mfa/verify` | `{ ticket, code }` | tokens |
| `POST /auth/refresh` | `{ refreshToken }` | new tokens (old refresh token revoked) |
| `POST /auth/external` | `{ provider, idToken }` | tokens for a user provisioned from SSO |
| `POST /auth/logout` | `{ refreshToken? }` | 204, session family revoked |
