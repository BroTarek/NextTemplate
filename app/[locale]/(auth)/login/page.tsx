import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

/**
 * Signed-in users never reach this page: proxy.ts redirects them
 * (GUEST_ONLY_ROUTES). `reason` explains why the user was sent here.
 */
export default async function LoginPage({ searchParams }: PageProps<"/[locale]/login">) {
  const { callbackUrl, reason } = await searchParams;
  const t = await getTranslations("Auth");

  const notice =
    reason === "expired"
      ? t("sessionExpired")
      : reason === "sso"
        ? t("ssoFailed")
        : reason === "reset"
          ? t("resetDone")
          : undefined;

  return (
    <main id="main" className="mx-auto flex min-h-[80vh] w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">{t("signInTitle")}</h1>
      {notice && (
        <p role="status" className="rounded-md border border-warning bg-warning/10 p-3 text-sm">
          {notice}
        </p>
      )}
      <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />
    </main>
  );
}
