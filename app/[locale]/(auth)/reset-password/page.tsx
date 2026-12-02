import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ResetPasswordForm } from "./ResetPasswordForm";

/**
 * Reached from the email link: /reset-password?token=…
 * `referrer: no-referrer` keeps the token out of the Referer header if the page
 * loads any third-party resource; the token is single-use and short-lived in .NET.
 */
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/[locale]/reset-password">) {
  const { token } = await searchParams;
  const t = await getTranslations("Auth");
  return (
    <main id="main" className="mx-auto flex min-h-[80vh] w-full max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">{t("resetTitle")}</h1>
      {typeof token === "string" && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p role="alert" className="text-sm text-destructive">{t("resetInvalid")}</p>
      )}
    </main>
  );
}
