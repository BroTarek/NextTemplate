# State management: which tool for which state?

Most "state management problems" are server data stored in the wrong place.
Pick by **who owns the data**, not by habit:

| Kind of state | Owner | Tool | Example in this repo |
|---|---|---|---|
| **Server state** (data from .NET) | the API | TanStack Query (client) / server components + `use cache` (server) | `features/users/hooks.ts`, `lib/data/fields.ts` |
| **URL state** (filters, sort, page, tab, selected id) | the address bar | `nuqs` | `features/users/search-params.ts` |
| **Form state** (values, errors, dirty) | the form | react-hook-form + Zod | `components/components/custom/Forms/V4` |
| **Global client UI state** (sidebar, palette, density) | the browser | Zustand | `stores/ui-store.ts` |
| **Local UI state** (is this dropdown open) | one component | `useState` / `useReducer` | everywhere |
| **Session / user** | the server (JWT) | server: `getSession()`; client: `useSession()` context | `lib/auth/session.ts` |
| **Theme, locale** | user preference | `next-themes`, `next-intl` (cookie/URL) | `components/theme`, `i18n/` |

## Decision questions

1. **Does it come from the API?** → TanStack Query or a server component. Never copy it into
   Zustand/Redux/useState (you would have to keep two copies in sync by hand).
2. **Should a refresh or a shared link keep it?** → URL (`nuqs`).
3. **Is it the value of an input?** → the form library.
4. **Do several far-apart components need it, and the server doesn't care?** → Zustand.
5. Otherwise → `useState` in the closest common parent.

Context is for **dependency injection** (session, theme, i18n, query client), not for
frequently changing values: every consumer re-renders on every change.

## Optimistic updates: two flavours

| | TanStack `onMutate` | React 19 `useOptimistic` |
|---|---|---|
| Data lives in | TanStack Query cache | props from a server component |
| Rollback | manual (snapshot → `setQueryData`) | automatic when the transition ends |
| Example | `useUpdateUserRole`, `useDeleteUser` (with Undo) | `features/users/FavoriteButton.tsx` |

## Server prefetch → client cache

`app/[locale]/(dashboard)/users/page.tsx` prefetches with the **same key** the client uses
(`features/users/keys.ts`) and passes it through `<HydrationBoundary>`. The table renders with
data on first paint, then the client takes over.

The QueryClient is created **per request on the server** (`getQueryClient()` in
`external_api/queryClient.ts`). A module-level singleton would share one user's data with
every other user on that server.
