"use client";

import { useEffect } from "react";
import { Command } from "cmdk";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { can } from "@/lib/authz";
import { useSession } from "@/components/auth/SessionProvider";
import { useUiStore } from "@/stores/ui-store";
import { NAV_ITEMS } from "./nav-items";

/**
 * ⌘K / Ctrl+K command palette (cmdk).
 *
 * Power users jump anywhere without the mouse: pages (filtered by permission),
 * recently visited pages, theme and language switching. cmdk provides fuzzy
 * search, arrow-key navigation and the ARIA combobox/listbox pattern;
 * Command.Dialog traps focus and closes on Escape.
 */
export function CommandPalette() {
  const t = useTranslations("Nav");
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const recent = useUiStore((s) => s.recentPages);
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { setTheme } = useTheme();
  const session = useSession();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!useUiStore.getState().commandPaletteOpen);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const pages = NAV_ITEMS.filter((i) => !i.requires || can(session?.user, i.requires.action, i.requires.resource));

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t("commandPalette")}
      className="fixed inset-x-0 top-[15vh] z-50 mx-auto w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-xl border bg-popover shadow-2xl"
      overlayClassName="fixed inset-0 z-50 bg-black/40"
    >
      <Command.Input placeholder={t("commandPalette")} className="w-full border-b bg-transparent px-4 py-3 outline-none" />
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="p-4 text-sm text-muted-foreground">—</Command.Empty>

        {recent.length > 0 && (
          <Command.Group heading="Recent" className="text-xs text-muted-foreground">
            {recent.map((p) => (
              <Command.Item key={p.href} value={`recent ${p.label}`} onSelect={() => run(() => router.push(p.href))} className="cursor-pointer rounded-md px-3 py-2 text-sm text-foreground aria-selected:bg-muted">
                {p.label}
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="Pages" className="text-xs text-muted-foreground">
          {pages.map((item) => (
            <Command.Item key={item.href} value={t(item.labelKey)} onSelect={() => run(() => router.push(item.href))} className="cursor-pointer rounded-md px-3 py-2 text-sm text-foreground aria-selected:bg-muted">
              <span aria-hidden="true" className="me-2">{item.icon}</span>
              {t(item.labelKey)}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading={t("toggleTheme")} className="text-xs text-muted-foreground">
          {(["light", "dark", "system"] as const).map((theme) => (
            <Command.Item key={theme} value={`theme ${theme}`} onSelect={() => run(() => setTheme(theme))} className="cursor-pointer rounded-md px-3 py-2 text-sm text-foreground aria-selected:bg-muted">
              {theme}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading={t("language")} className="text-xs text-muted-foreground">
          {routing.locales.map((locale) => (
            <Command.Item
              key={locale}
              value={`language ${locale}`}
              // @ts-expect-error -- params match the current pathname
              onSelect={() => run(() => router.replace({ pathname, params }, { locale }))}
              className="cursor-pointer rounded-md px-3 py-2 text-sm text-foreground aria-selected:bg-muted"
            >
              {locale.toUpperCase()}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
