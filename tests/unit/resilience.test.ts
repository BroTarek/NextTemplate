// @vitest-environment node
/**
 * The retry and circuit-breaker logic decides how the app behaves when .NET is
 * slow or down. It had no tests; a wrong condition here means either hammering
 * a struggling API or giving up on a request that would have succeeded.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { CircuitBreaker } from "@/external_api/utils/circuitBreaker";
import { DEFAULT_RETRY_CONFIG, calculateDelay, isRetryableError, parseRetryAfterHeader } from "@/external_api/utils/retry";
import { HttpError, HttpErrorType } from "@/external_api/errors/HttpError";
import { NetworkError, NetworkErrorType } from "@/external_api/errors/NetworkError";

const noJitter = { ...DEFAULT_RETRY_CONFIG, jitter: false };

describe("calculateDelay (exponential backoff)", () => {
  it("doubles the delay on every attempt", () => {
    expect(calculateDelay(0, noJitter)).toBe(1000);
    expect(calculateDelay(1, noJitter)).toBe(2000);
    expect(calculateDelay(2, noJitter)).toBe(4000);
  });

  it("never exceeds maxDelay", () => {
    expect(calculateDelay(20, noJitter)).toBe(30_000);
  });

  it("jitter keeps the delay between 50% and 100% of the base value", () => {
    for (let i = 0; i < 200; i++) {
      const d = calculateDelay(2, DEFAULT_RETRY_CONFIG);
      expect(d).toBeGreaterThanOrEqual(2000);
      expect(d).toBeLessThanOrEqual(4000);
    }
  });
});

describe("isRetryableError", () => {
  it.each([408, 429, 500, 502, 503, 504])("retries HTTP %i", (status) => {
    expect(isRetryableError(new HttpError(HttpErrorType.UNKNOWN_HTTP_ERROR, status, "x"))).toBe(true);
  });

  it.each([400, 401, 403, 404, 409, 422])("does not retry HTTP %i", (status) => {
    expect(isRetryableError(new HttpError(HttpErrorType.UNKNOWN_HTTP_ERROR, status, "x"))).toBe(false);
  });

  it("never retries a request the user cancelled", () => {
    expect(isRetryableError(new NetworkError(NetworkErrorType.ABORTED, "cancelled"))).toBe(false);
  });

  it("retries timeouts and refused connections", () => {
    expect(isRetryableError(new NetworkError(NetworkErrorType.CONNECTION_TIMEOUT, "t"))).toBe(true);
    expect(isRetryableError(new NetworkError(NetworkErrorType.CONNECTION_REFUSED, "r"))).toBe(true);
  });

  it("does not retry certificate or CORS errors (retrying cannot fix them)", () => {
    expect(isRetryableError(new NetworkError(NetworkErrorType.SSL_CERTIFICATE_ERROR, "s"))).toBe(false);
    expect(isRetryableError(new NetworkError(NetworkErrorType.CORS_ERROR, "c"))).toBe(false);
  });
});

describe("parseRetryAfterHeader", () => {
  it("reads seconds", () => expect(parseRetryAfterHeader("120")).toBe(120_000));
  it("reads an HTTP date in the future", () => {
    const inFiveSeconds = new Date(Date.now() + 5000).toUTCString();
    expect(parseRetryAfterHeader(inFiveSeconds)).toBeGreaterThan(3000);
  });
  it("returns 0 for a date in the past", () => {
    expect(parseRetryAfterHeader(new Date(Date.now() - 60_000).toUTCString())).toBe(0);
  });
  it("returns null for missing or garbage values", () => {
    expect(parseRetryAfterHeader(undefined)).toBeNull();
    expect(parseRetryAfterHeader("soon")).toBeNull();
  });
});

describe("CircuitBreaker", () => {
  afterEach(() => vi.useRealTimers());

  it("opens after `threshold` consecutive failures", () => {
    const breaker = new CircuitBreaker(3, 1000);
    breaker.recordFailure();
    breaker.recordFailure();
    expect(breaker.isOpen()).toBe(false);
    breaker.recordFailure();
    expect(breaker.isOpen()).toBe(true);
    expect(breaker.getState()).toBe("OPEN");
  });

  it("a success resets the failure count while closed", () => {
    const breaker = new CircuitBreaker(3, 1000);
    breaker.recordFailure();
    breaker.recordFailure();
    breaker.recordSuccess();
    breaker.recordFailure();
    expect(breaker.isOpen()).toBe(false);
  });

  it("goes HALF_OPEN after the timeout and closes again on a successful trial", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
    const breaker = new CircuitBreaker(1, 1000);
    breaker.recordFailure();
    expect(breaker.isOpen()).toBe(true);

    vi.setSystemTime(new Date("2026-12-02T10:00:02Z"));
    expect(breaker.isOpen()).toBe(false); // trial request allowed
    expect(breaker.getState()).toBe("HALF_OPEN");

    breaker.recordSuccess();
    expect(breaker.getState()).toBe("CLOSED");
  });

  it("re-opens if the trial request fails", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
    const breaker = new CircuitBreaker(1, 1000);
    breaker.recordFailure();
    vi.setSystemTime(new Date("2026-12-02T10:00:02Z"));
    breaker.isOpen(); // → HALF_OPEN
    breaker.recordFailure();
    expect(breaker.getState()).toBe("OPEN");
  });
});
