"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Light / dark / system switcher. next-themes stores the choice in
 * localStorage and sets class="dark" on <html> BEFORE first paint (inline
 * script), so there is no white flash. The tokens in app/globals.css do the rest.
 */
export function ThemeToggle() {
  const t = useTranslations("Nav");
  const { theme, setTheme } = useTheme();
  // The theme is unknown on the server: render only after mount to avoid a hydration mismatch.
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  if (!mounted) return <span className="inline-block size-9" aria-hidden="true" />;

  const options = [
    { value: "light", label: "☀️" },
    { value: "dark", label: "🌙" },
    { value: "system", label: "💻" },
  ] as const;

  return (
    <div role="radiogroup" aria-label={t("toggleTheme")} className="inline-flex rounded-md border p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={theme === o.value}
          aria-label={o.value}
          onClick={() => setTheme(o.value)}
          className="rounded px-2 py-1 text-sm aria-checked:bg-muted"
        >
          <span aria-hidden="true">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
