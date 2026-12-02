import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { MFA_TICKET_COOKIE } from "@/lib/auth/config";
import { MfaForm } from "./MfaForm";

/**
 * Second factor. Reached only after a correct password, when .NET answered
 * { mfaRequired: true, mfaTicket }. The ticket (httpOnly, 5 minutes) proves
 * step one succeeded; without it the page sends the user back to /login.
 */
export default async function MfaPage({ params, searchParams }: PageProps<"/[locale]/mfa">) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;
  if (!(await cookies()).get(MFA_TICKET_COOKIE)) {
    redirect({ href: "/login?reason=expired", locale });
  }
  const t = await getTranslations("Auth");

  return (
    <main id="main" className="mx-auto flex min-h-[80vh] w-full max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">{t("mfaTitle")}</h1>
      <p className="text-sm text-muted-foreground">{t("mfaDescription")}</p>
      <MfaForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />
    </main>
  );
}
