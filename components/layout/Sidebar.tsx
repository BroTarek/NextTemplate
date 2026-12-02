"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { can } from "@/lib/authz";
import { useSession } from "@/components/auth/SessionProvider";
import { useFlags } from "@/lib/flags/FlagsProvider";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type NavItem } from "./nav-items";

/** Items the user may see: permission check (RBAC) + feature flag. */
function useVisibleItems(): NavItem[] {
  const session = useSession();
  const flags = useFlags();
  return NAV_ITEMS.filter(
    (item) =>
      (!item.requires || can(session?.user, item.requires.action, item.requires.resource)) &&
      (!item.flag || flags[item.flag] === true),
  );
}

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const items = useVisibleItems();

  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? t(item.labelKey) : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted",
                active && "bg-muted font-semibold text-foreground",
              )}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span className={cn(collapsed && "sr-only")}>{t(item.labelKey)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Desktop: a persistent, collapsible sidebar (preference stored in Zustand).
 * Mobile: an off-canvas drawer opened from the header, closed on navigation.
 * Items the user cannot access are not rendered at all.
 */
export function Sidebar() {
  const t = useTranslations("Nav");
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggle = useUiStore((s) => s.toggleSidebar);
  const mobileOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobileOpen = useUiStore((s) => s.setMobileNavOpen);

  return (
    <>
      <nav
        aria-label={t("dashboard")}
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-e bg-card p-3 transition-[width] md:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <NavLinks collapsed={collapsed} />
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? t("openMenu") : t("closeMenu")}
          className="mt-auto rounded-md p-2 text-sm hover:bg-muted"
        >
          {/* rtl:rotate-180 flips the arrow for right-to-left layouts */}
          <span aria-hidden="true" className={cn("inline-block rtl:rotate-180", !collapsed && "rotate-180 rtl:rotate-0")}>
            ➜
          </span>
        </button>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label={t("closeMenu")}
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <nav aria-label={t("dashboard")} className="absolute inset-y-0 start-0 w-64 bg-card p-3 shadow-xl">
            <NavLinks collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </nav>
        </div>
      )}
    </>
  );
}
