import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Shared by app/forbidden.tsx (forbidden() from server code) and /[locale]/forbidden (proxy rewrite). */
export async function ForbiddenView() {
  const t = await getTranslations("Errors");
  const nav = await getTranslations("Nav");
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-7xl font-black text-muted">403</p>
      <h1 className="text-2xl font-bold">{t("forbiddenTitle")}</h1>
      <p className="text-muted-foreground">{t("forbiddenBody")}</p>
      <Link href="/dashboard" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
        {nav("dashboard")}
      </Link>
    </main>
  );
}
