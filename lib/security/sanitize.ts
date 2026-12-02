/**
 * XSS prevention helpers.
 *
 * Rule of thumb: React already escapes text, so XSS only gets in through
 *   1. dangerouslySetInnerHTML  → always pass the HTML through sanitizeHtml()
 *   2. URLs in href/src          → always pass user URLs through safeUrl()
 *   3. Inline event handlers / eval / new Function → never build them from input
 *
 * isomorphic-dompurify works in server components (jsdom) and in the browser.
 */
import DOMPurify from "isomorphic-dompurify";

const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * Returns the URL if it uses a safe protocol, otherwise "#".
 * Blocks `javascript:`, `data:`, `vbscript:` and protocol-relative tricks.
 */
export function safeUrl(raw: string, { allowDataImages = false } = {}): string {
  const value = raw.trim();
  // Relative URLs ("/path", "#anchor", "?q=1") are safe.
  if (/^[/#?](?!\/)/.test(value)) return value;
  try {
    const url = new URL(value);
    if (ALLOWED_PROTOCOLS.has(url.protocol)) return url.toString();
    if (allowDataImages && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(value)) return value;
  } catch {
    // Not an absolute URL and not a safe relative one.
  }
  return "#";
}

/** Sanitize rich HTML (e.g. from a CMS or a rich-text editor) before rendering it. */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "script", "iframe", "form", "input"],
    FORBID_ATTR: ["style", "onerror", "onload", "onclick"],
    ALLOW_DATA_ATTR: false,
  });
}

/** Strip every tag; use for plain-text fields that must never contain markup. */
export function stripTags(dirty: string): string {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

/**
 * Component example:
 *
 *   <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.bodyHtml) }} />
 *   <a href={safeUrl(user.website)} rel="noopener noreferrer" target="_blank">…</a>
 */
