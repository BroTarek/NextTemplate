import type { ReactNode } from "react";

/**
 * Public legal pages. The body text is English for now: legal wording must be
 * translated by a professional and approved by counsel, not machine-translated.
 * `lang="en" dir="ltr"` makes screen readers pronounce it correctly on /ar pages.
 */
export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <article lang="en" dir="ltr" className="space-y-6 text-[15px] leading-7 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ms-5 [&_li]:list-disc [&_table]:w-full [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2 [&_th]:text-start">
        {children}
      </article>
    </main>
  );
}
