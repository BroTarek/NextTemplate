# SEO and link sharing

Most of this app is private (behind login) and is `noindex`. SEO applies to the public pages:
home, privacy policy, accessibility statement (and any marketing pages you add).

| Concern | Where |
|---|---|
| `robots.txt` (staging never indexed; private areas disallowed) | `app/robots.ts` |
| `sitemap.xml` with per-language alternates | `app/sitemap.ts` |
| canonical + `hreflang` + `x-default` | `lib/seo/metadata.ts` → `alternatesFor()` |
| Page metadata (title, description, Open Graph, Twitter) | `buildPageMetadata()`; defaults in `app/[locale]/layout.tsx` |
| Generated Open Graph image per locale (Arabic font included) | `app/[locale]/opengraph-image.tsx` |
| Structured data (Organization, WebSite, BreadcrumbList) | `components/seo/JsonLd.tsx` (XSS-safe, nonce) |
| Private pages `noindex` | `app/[locale]/(dashboard)/layout.tsx`, auth pages |

## Adding a public page

```ts
export async function generateMetadata({ params }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, path: "/pricing", title: "Pricing", description: "…" });
}
```

Then add `/pricing` to `PUBLIC_PAGES` in `app/sitemap.ts`.

## Checks before launch

- Google Search Console: submit `/sitemap.xml`, check "International targeting" for hreflang errors.
- Rich Results Test for JSON-LD; opengraph.xyz (or LinkedIn Post Inspector) for previews.
- Lighthouse SEO score 100 on public pages (the a11y fixes help here too).
