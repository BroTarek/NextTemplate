import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FormattingShowcase } from "@/components/i18n/FormattingShowcase";

/** Landing page: an index of the notebook sections. */
export default async function HomePage() {
  const t = await getTranslations("Nav");

  const sections = [
    { href: "/dashboard", label: t("dashboard"), note: "Suspense streaming, charts, section error boundaries" },
    { href: "/users", label: t("users"), note: "URL state (nuqs), optimistic updates, virtualization, export" },
    { href: "/fields", label: t("fields"), note: "'use cache' + cacheTag, server action + updateTag, 422 field errors" },
    { href: "/audit", label: t("audit"), note: "Audit trail with field-level diffs" },
    { href: "/admin", label: t("admin"), note: "Role-protected route (proxy + forbidden())" },
    { href: "/images", label: "next/image", note: "Image optimisation demo" },
  ] as const;

  return (
    <main id="main" className="mx-auto max-w-4xl space-y-10 p-6">
      <ul className="grid gap-4 sm:grid-cols-2">
        {sections.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="block rounded-xl border p-4 hover:bg-muted">
              <span className="font-semibold">{s.label}</span>
              <span className="block text-sm text-muted-foreground">{s.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section aria-labelledby="formatting-heading" className="space-y-3">
        <h2 id="formatting-heading" className="text-lg font-semibold">Intl formatting</h2>
        <FormattingShowcase />
      </section>
    </main>
  );
}
