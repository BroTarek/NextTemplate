import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default async function ForgotPasswordPage() {
  const t = await getTranslations("Auth");
  return (
    <main id="main" className="mx-auto flex min-h-[80vh] w-full max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">{t("forgotTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("forgotDescription")}</p>
      <ForgotPasswordForm />
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("signIn")}</Link>
    </main>
  );
}
