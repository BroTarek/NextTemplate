import { QueryClient, QueryCache, MutationCache, isServer, defaultShouldDehydrateQuery } from '@tanstack/react-query';
import * as Sentry from '@sentry/nextjs';
import { getUserFriendlyError } from './utils/getUserFriendlyError';
import { globalErrorNotifier } from './errorNotifier';
import { HttpError } from './errors/HttpError';
import { NetworkError, NetworkErrorType } from './errors/NetworkError';
import { DetailedValidationError } from './errors/DetailedValidationError';

/**
 * Report to Sentry only what engineers can act on:
 *  - skip cancellations and 401 (normal: session expired → refresh flow),
 *  - skip 4xx validation/business errors (shown inline in forms),
 *  - report 5xx, network failures and schema mismatches (API contract broken).
 */
function reportToSentry(error: unknown, kind: 'query' | 'mutation', key?: unknown) {
    if (error instanceof NetworkError && error.type === NetworkErrorType.ABORTED) return;
    if (error instanceof HttpError && error.status < 500) return;
    Sentry.captureException(error, {
        tags: {
            source: `tanstack-${kind}`,
            errorType: error instanceof Error ? error.name : 'unknown',
            ...(error instanceof HttpError ? { status: String(error.status) } : {}),
            ...(error instanceof NetworkError ? { networkError: error.type } : {}),
            correlation_id: (error as { correlationId?: string }).correlationId,
        },
        extra: {
            queryKey: key,
            url: error instanceof HttpError || error instanceof NetworkError ? error.url : undefined,
            validation: error instanceof DetailedValidationError ? error.toJSON() : undefined,
        },
        // Group by endpoint + type instead of by message text.
        fingerprint: ['{{ default }}', error instanceof HttpError ? `${error.status}` : String(kind)],
    });
}

export const createConfiguredQueryClient = () => {
    return new QueryClient({
        queryCache: new QueryCache({
            onError: (error: unknown, query) => {
                reportToSentry(error, 'query', query.queryKey);
                // Queries that already show data keep it; only show the modal
                // when the user would otherwise see nothing.
                if (query.state.data === undefined) {
                    globalErrorNotifier.showError(getUserFriendlyError(error));
                }
            },
        }),
        mutationCache: new MutationCache({
            onError: (error: unknown, _vars, _ctx, mutation) => {
                reportToSentry(error, 'mutation', mutation.options.mutationKey);
                // Mutations with their own onError (forms mapping 422s) handle it inline.
                if (!mutation.options.onError) {
                    globalErrorNotifier.showError(getUserFriendlyError(error));
                }
            },
        }),
        defaultOptions: {
            queries: {
                // Axios already retries transient errors with backoff → avoid 3 x 3 = 9 requests.
                retry: false,
                // With SSR prefetching, a staleTime above 0 avoids refetching
                // immediately on the client what the server just fetched.
                staleTime: 60 * 1000,
                gcTime: 10 * 60 * 1000,
                refetchOnWindowFocus: false,
            },
            dehydrate: {
                // Also stream pending queries started on the server (useSuspenseQuery + streaming).
                shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
            },
        },
    });
};

let browserQueryClient: QueryClient | undefined;

/**
 * FIXED: this module used to export one `queryClient` singleton. On the
 * server that single cache is shared by EVERY request, so user A's data could
 * be served to user B. Now:
 *   - server: a new client per request (call getQueryClient() in the server component),
 *   - browser: one client for the lifetime of the tab.
 */
export function getQueryClient(): QueryClient {
    if (isServer) return createConfiguredQueryClient();
    browserQueryClient ??= createConfiguredQueryClient();
    return browserQueryClient;
}
