/**
 * Locale-aware replacements for next/link and next/navigation.
 * Always import Link/redirect/useRouter/usePathname from here, never from
 * "next/link" or "next/navigation", so the current locale is kept in URLs.
 *
 *   <Link href="/users">          → "/users" in English, "/ar/users" in Arabic
 *   router.replace(pathname, { locale: "ar" })  → switch language, same page
 */
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
