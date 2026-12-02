import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage() {
  const t = await getTranslations("Auth");
  return (
    <main id="main" className="mx-auto flex min-h-[80vh] w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">{t("registerTitle")}</h1>
      <RegisterForm />
      <Link href="/login" className="text-sm underline-offset-4 hover:underline">{t("haveAccount")}</Link>
    </main>
  );
}
