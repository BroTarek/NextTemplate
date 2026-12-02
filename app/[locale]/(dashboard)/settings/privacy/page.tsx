import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth/session";
import { Skeleton } from "@/components/ui/skeleton";
import { DataRightsPanel } from "@/features/privacy/DataRightsPanel";

export const metadata: Metadata = { title: "Privacy and data" };

/** /settings/privacy: consent choices, download my data, delete my account. */
export default async function PrivacySettingsPage() {
  const t = await getTranslations("Privacy");
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{t("settingsTitle")}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Panel />
      </Suspense>
    </div>
  );
}

async function Panel() {
  const session = await requireSession();
  return <DataRightsPanel email={session.user.email} />;
}
