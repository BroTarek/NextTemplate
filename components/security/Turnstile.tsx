"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const FIELD = "cf-turnstile-response";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

/**
 * Loads the Turnstile script once per page.
 *
 * No SRI here on purpose: Cloudflare updates api.js continuously and states
 * it must not be pinned or self-hosted, so an `integrity` hash would break
 * it. It is allowed by the CSP because a trusted (nonced) script inserts it
 * ('strict-dynamic'), and its iframe origin is listed in frame-src.
 * See docs/security.md → "Third-party scripts".
 */
function loadScript(): Promise<void> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

interface TurnstileProps {
  action: "login" | "register" | "forgot_password" | "reset_password";
  /** Change this value (e.g. pass the server action's result) to get a fresh token after each submit. */
  resetKey?: unknown;
}

/**
 * Bot check widget. Put it inside a <form>: it adds the hidden input
 * "cf-turnstile-response" that the server action verifies.
 *
 * appearance "interaction-only": invisible for most visitors; a checkbox
 * appears only when Cloudflare is unsure. Language and theme follow the app.
 * Renders nothing when no site key is configured (local dev without Cloudflare).
 */
export function Turnstile({ action, resetKey }: TurnstileProps) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !container.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !container.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(container.current, {
          sitekey: siteKey,
          action,
          theme: resolvedTheme === "dark" ? "dark" : "light",
          language: locale,
          appearance: "interaction-only",
          "response-field-name": FIELD,
          "refresh-expired": "auto",
        });
      })
      .catch(() => {
        /* the server rejects the form with a clear message; nothing else to do here */
      });
    return () => {
      cancelled = true;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, action, locale, resolvedTheme]);

  // Tokens are single-use: every server response needs a new one.
  useEffect(() => {
    if (resetKey !== undefined && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  if (!siteKey) return null;
  return <div ref={container} aria-label={t("captchaLabel")} className="min-h-[65px]" />;
}
