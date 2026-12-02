import { getTranslations } from "next-intl/server";

/** Pre-cached by the service worker; shown when a page is requested offline. */
export default async function OfflinePage() {
  const t = await getTranslations("Offline");
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-5xl" aria-hidden="true">📡</p>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted-foreground">{t("body")}</p>
    </main>
  );
}
