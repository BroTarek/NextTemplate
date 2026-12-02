"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useSession } from "@/components/auth/SessionProvider";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { LocaleSwitcher } from "@/components/i18n/LocaleSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { rehydrateUiStore, useUiStore } from "@/stores/ui-store";
import { Breadcrumbs } from "./Breadcrumbs";
import { CommandPalette } from "./CommandPalette";
import { Sidebar } from "./Sidebar";
import { NAV_ITEMS } from "./nav-items";

/**
 * The authenticated application frame:
 *
 *   ┌──────────┬──────────────────────────────────────────┐
 *   │          │ ☰  Home › Users      [⌘K] 🌙 AR  Ali ▾   │ header
 *   │ Sidebar  ├──────────────────────────────────────────┤
 *   │          │                                          │
 *   │          │  <main id="main"> page </main>            │
 *   └──────────┴──────────────────────────────────────────┘
 *
 * Used by app/[locale]/(dashboard)/layout.tsx.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Nav");
  const session = useSession();
  const pathname = usePathname();
  const setMobileOpen = useUiStore((s) => s.setMobileNavOpen);
  const setPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const addRecent = useUiStore((s) => s.addRecentPage);

  useEffect(() => {
    rehydrateUiStore();
  }, []);

  // Remember visited pages for the command palette's "Recent" group.
  useEffect(() => {
    const item = NAV_ITEMS.find((i) => pathname.startsWith(i.href));
    if (item) addRecent({ href: pathname, label: t(item.labelKey) });
  }, [pathname, addRecent, t]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-2 backdrop-blur">
          <button
            type="button"
            className="rounded-md p-2 hover:bg-muted md:hidden"
            aria-label={t("openMenu")}
            onClick={() => setMobileOpen(true)}
          >
            <span aria-hidden="true">☰</span>
          </button>
          <Breadcrumbs />
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted sm:block"
            >
              {t("commandPalette")}
            </button>
            <ThemeToggle />
            <LocaleSwitcher />
            {session && (
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-md px-2 py-1 text-sm hover:bg-muted">
                  {session.user.name}
                </summary>
                <div className="absolute end-0 mt-1 w-48 rounded-md border bg-popover p-1 shadow-lg">
                  <p className="px-3 py-2 text-xs text-muted-foreground">{session.user.email} · {session.user.role}</p>
                  <LogoutButton />
                </div>
              </details>
            )}
          </div>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 p-4 outline-none md:p-6">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
