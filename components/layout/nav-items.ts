import type { Action, ResourceType } from "@/lib/authz/types";
import type { FlagName } from "@/lib/flags/definitions";

/** Single source of truth for the sidebar, breadcrumbs and command palette. */
export interface NavItem {
  href: string;
  /** Key in the "Nav" messages namespace */
  labelKey: "dashboard" | "users" | "fields" | "audit" | "admin" | "settings";
  icon: string;
  /** Hidden unless the user has this permission */
  requires?: { action: Action; resource: ResourceType };
  /** Feature flag that must be on (lib/flags) */
  flag?: FlagName;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", labelKey: "dashboard", icon: "📊" },
  { href: "/users", labelKey: "users", icon: "👥", requires: { action: "view", resource: "users" } },
  { href: "/fields", labelKey: "fields", icon: "🗂️", requires: { action: "view", resource: "fields" } },
  { href: "/audit", labelKey: "audit", icon: "🧾", requires: { action: "view", resource: "audit" }, flag: "auditLog" },
  { href: "/admin", labelKey: "admin", icon: "🛡️", requires: { action: "view", resource: "admin" } },
  { href: "/settings/privacy", labelKey: "settings", icon: "⚙️" },
];
