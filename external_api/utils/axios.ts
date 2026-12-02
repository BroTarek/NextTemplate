import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { z, ZodError } from 'zod';
import { DetailedValidationError } from '../errors/DetailedValidationError';
import { analyzeNetworkError } from './analyzeNetworkError';
import { analyzeHttpError } from './analyzeHttpError';
import { getSchemaShape } from './validationHelper';
import {
    RetryConfig,
    DEFAULT_RETRY_CONFIG,
    calculateDelay,
    isRetryableError,
    parseRetryAfterHeader,
} from './retry';
import { globalCircuitBreaker } from './circuitBreaker';
import { HttpError } from '../errors/HttpError';
import { NetworkError, NetworkErrorType } from '../errors/NetworkError';
import { CSRF_HEADER, getCsrfTokenFromDocument } from '@/lib/security/csrf';
import { CORRELATION_HEADER, newCorrelationId } from '@/lib/observability/correlation';
import { refreshSession, redirectToLogin } from '@/lib/auth/refresh-client';

declare module 'axios' {
    export interface AxiosRequestConfig {
        schema?: z.ZodSchema | undefined;
        zodSchema?: z.ZodSchema | undefined;
        skipValidation?: boolean | undefined;
        schemaDescription?: Record<string, any> | undefined;
        retryConfig?: RetryConfig | undefined;
        _retry?: boolean;
        _authRetried?: boolean;
        retryCount?: number;
        /** Opt out of the automatic 401 → refresh → retry flow */
        skipAuthRefresh?: boolean;
    }
}

/**
 * Browser → Next.js BFF (/api/bff) → .NET.
 *
 * Fixed: the old baseURL read `import.meta.env.VITE_API_BASE_URL`, a Vite-only
 * variable that is always undefined in Next.js. NEXT_PUBLIC_* variables are
 * inlined at build time. On the server, use lib/api/server.ts instead.
 */
const apiClient: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || '/api/bff',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true, // send the httpOnly auth cookies to the BFF
});

/** Methods that are safe to repeat automatically (RFC 9110 idempotent methods). */
const IDEMPOTENT = new Set(['get', 'head', 'options', 'put', 'delete']);

function isIdempotent(config: InternalAxiosRequestConfig): boolean {
    // POST/PATCH become retryable only when the caller sends an Idempotency-Key,
    // which .NET uses to return the first result instead of creating a duplicate.
    return IDEMPOTENT.has((config.method ?? 'get').toLowerCase()) || !!config.headers?.['Idempotency-Key'];
}

function createValidationError(
    schema: z.ZodSchema,
    data: unknown,
    schemaDescription?: Record<string, any>
): DetailedValidationError | null {
    try {
        schema.parse(data);
        return null;
    } catch (error) {
        if (error instanceof ZodError) {
            return new DetailedValidationError(schemaDescription || getSchemaShape(schema), data, error);
        }
        throw error;
    }
}

// --- Request Interceptor ---
apiClient.interceptors.request.use((config) => {
    // 1. Circuit breaker: fail fast BEFORE sending while the API is known to be down.
    //    (The old version only checked after a request had already failed.)
    if (globalCircuitBreaker.isOpen()) {
        return Promise.reject(
            new NetworkError(NetworkErrorType.CONNECTION_REFUSED, 'Service temporarily unavailable (circuit open).', undefined, config.url)
        );
    }

    // 2. Correlation ID: one per logical request, kept across retries.
    config.headers[CORRELATION_HEADER] ??= newCorrelationId();

    // 3. CSRF double-submit token on state-changing requests.
    const method = (config.method ?? 'get').toLowerCase();
    if (!['get', 'head', 'options'].includes(method)) {
        const csrf = getCsrfTokenFromDocument();
        if (csrf) config.headers[CSRF_HEADER] = csrf;
    }
    return config;
});

// --- Response Interceptor (Success) ---
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        globalCircuitBreaker.recordSuccess();

        const schema = response.config.schema || response.config.zodSchema;
        if (schema && !response.config.skipValidation) {
            const validationError = createValidationError(schema, response.data, response.config.schemaDescription);
            if (validationError) {
                console.error('[API Validation Error]', validationError.toJSON());
                return Promise.reject(validationError);
            }
        }
        return response;
    },
    // --- Response Interceptor (Error) ---
    async (error: AxiosError) => {
        const config = error.config;

        if (axios.isCancel(error)) {
            return Promise.reject(analyzeNetworkError(error));
        }

        // 1. Expired access token → refresh once (single flight), then replay.
        if (
            error.response?.status === 401 &&
            config &&
            !config._authRetried &&
            !config.skipAuthRefresh &&
            !config.url?.includes('/auth/')
        ) {
            config._authRetried = true;
            const refreshed = await refreshSession();
            if (refreshed) return apiClient(config);
            if (typeof window !== 'undefined') redirectToLogin('expired');
        }

        const domainError = !error.response ? analyzeNetworkError(error) : analyzeHttpError(error);
        // Same ID the BFF/.NET logged: search it in Sentry, Loki and Serilog.
        (domainError as { correlationId?: string | undefined }).correlationId =
            (config?.headers?.[CORRELATION_HEADER] as string | undefined) ?? undefined;

        // 2. Retry with backoff: only transient errors, only idempotent requests.
        if (config && isIdempotent(config)) {
            const mergedConfig: Required<RetryConfig> = { ...DEFAULT_RETRY_CONFIG, ...config.retryConfig };
            config.retryCount = config.retryCount || 0;

            if (config.retryCount < mergedConfig.maxRetries && isRetryableError(domainError, mergedConfig)) {
                config.retryCount++;
                const serverDelay = parseRetryAfterHeader(error.response?.headers?.['retry-after']);
                const delay = serverDelay ?? calculateDelay(config.retryCount - 1, mergedConfig);
                console.warn(`[Axios Retry] ${config.url} attempt ${config.retryCount}/${mergedConfig.maxRetries} in ${delay}ms`);
                await new Promise((resolve) => setTimeout(resolve, delay));
                return apiClient(config);
            }
        }

        // 3. Circuit breaker counts only failures that mean "the server is unhealthy"
        //    (network errors, 5xx). A 404 or 422 is a normal answer, not an outage.
        const serverUnhealthy =
            domainError instanceof NetworkError ||
            (domainError instanceof HttpError && domainError.status >= 500);
        if (serverUnhealthy) globalCircuitBreaker.recordFailure();

        return Promise.reject(domainError);
    }
);

export const axiosInstance = apiClient;
export default apiClient;
