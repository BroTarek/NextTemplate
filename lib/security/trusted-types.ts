/**
 * Trusted Types
 * =============
 *
 * DOM XSS happens when a string reaches a dangerous "sink":
 * element.innerHTML = …, script.src = …, eval(…), document.write(…).
 * With the CSP directive `require-trusted-types-for 'script'`, the browser
 * REJECTS plain strings at those sinks; only values created by a named,
 * allow-listed policy are accepted. Every sink in the app then goes through
 * one reviewed piece of code: this file.
 *
 * The "default" policy is a safety net called automatically whenever a plain
 * string hits a sink (including from third-party code):
 *   createHTML       → sanitised by DOMPurify
 *   createScriptURL  → only our origin and an explicit allow-list
 *   createScript     → always refused (no eval / new Function / inline strings)
 *
 * Roll-out: proxy.ts sends the directive as Content-Security-Policy-REPORT-ONLY,
 * so violations are reported (Sentry) without breaking anything. Once reports
 * are clean for a few weeks, move it into the enforced CSP (lib/security/csp.ts).
 * Supported in Chromium browsers; others simply ignore it.
 */
import DOMPurify from "isomorphic-dompurify";

const ALLOWED_SCRIPT_ORIGINS = ["https://challenges.cloudflare.com"];

type TrustedTypePolicyFactory = {
  createPolicy(
    name: string,
    rules: {
      createHTML?: (input: string) => string;
      createScriptURL?: (input: string) => string;
      createScript?: (input: string) => string;
    },
  ): unknown;
};

export function registerTrustedTypesPolicy(): void {
  const tt = (globalThis as { trustedTypes?: TrustedTypePolicyFactory }).trustedTypes;
  if (!tt) return; // browser without Trusted Types support

  try {
    tt.createPolicy("default", {
      createHTML: (input) => DOMPurify.sanitize(input, { RETURN_TRUSTED_TYPE: false }),
      createScriptURL: (input) => {
        const url = new URL(input, location.href);
        if (url.origin === location.origin || ALLOWED_SCRIPT_ORIGINS.includes(url.origin)) return url.toString();
        throw new TypeError(`Blocked script URL by Trusted Types policy: ${url.origin}`);
      },
      createScript: () => {
        throw new TypeError("Blocked inline script creation by Trusted Types policy");
      },
    });
  } catch {
    // "default" already exists (hot reload, or registered twice): fine.
  }
}

/** Header value for proxy.ts (report-only first; see comment above). */
export function trustedTypesCspDirectives(reportUri?: string): string {
  return [
    "require-trusted-types-for 'script'",
    // Policies allowed to exist: ours, DOMPurify's, and the one Next.js' bundler
    // runtime uses for chunk loading. Check the names in the reports before enforcing.
    "trusted-types default dompurify nextjs#bundler 'allow-duplicates'",
    ...(reportUri ? [`report-uri ${reportUri}`] : []),
  ].join("; ");
}
