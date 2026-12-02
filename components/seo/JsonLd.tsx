import { headers } from "next/headers";
import type { Organization, WebSite, BreadcrumbList, WithContext } from "schema-dts";

type Schema = WithContext<Organization> | WithContext<WebSite> | WithContext<BreadcrumbList>;

/**
 * Structured data (JSON-LD) for rich results: organisation logo/knowledge
 * panel, sitelinks search box, breadcrumbs in search results.
 * Types come from `schema-dts`, so typos in schema.org properties are compile errors.
 *
 * Security: JSON.stringify does NOT escape "<", so a value like
 * "</script><script>alert(1)</script>" coming from data would close the tag
 * and inject a script. Escaping "<" as < keeps it inert. The CSP nonce
 * is added because this is an inline <script> element.
 *
 * Validate with https://search.google.com/test/rich-results.
 */
export async function JsonLd({ data }: { data: Schema | Schema[] }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: json }} />;
}

export function organizationSchema(siteUrl: string): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Next Template",
    url: siteUrl,
    logo: `${siteUrl}/icons/icon.svg`,
    sameAs: ["https://github.com/BroTarek/NextTemplate"],
  };
}

export function websiteSchema(siteUrl: string, inLanguage: string): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Next Template",
    url: siteUrl,
    inLanguage,
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.url })),
  };
}
