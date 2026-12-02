import { getTranslations } from "next-intl/server";

/**
 * WCAG 2.4.1 Bypass Blocks: the first Tab on every page reveals
 * "Skip to main content", so keyboard and screen-reader users do not have to
 * tab through the whole sidebar on each navigation. Every page's main region
 * has id="main" (AppShell and the auth pages).
 */
export async function SkipLink() {
  const t = await getTranslations("Common");
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
    >
      {t("skipToContent")}
    </a>
  );
}
