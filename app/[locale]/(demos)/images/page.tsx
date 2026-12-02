import Image from "next/image";

/**
 * next/image demo (moved from app/page.tsx).
 *
 * The old version imported public/img.jpg, which was deleted, and broke
 * `next build`. It now uses a remote image allowed in next.config.ts
 * (images.remotePatterns) plus notes on the three ways to size an image.
 */
export default function ImagesDemoPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <section>
        <h2 className="font-semibold">1. Remote image with explicit width/height</h2>
        {/* width/height reserve space → no layout shift (CLS) while loading */}
        <Image
          src="https://via.assets.so/game.png?id=1&w=800&h=450"
          width={800}
          height={450}
          alt="Sample game artwork"
          className="h-auto w-full max-w-[600px] object-cover"
          priority // above the fold: preload instead of lazy-loading (better LCP)
        />
      </section>

      <section>
        <h2 className="font-semibold">2. Fill mode inside a sized parent</h2>
        {/* `fill` makes the image cover its relative parent; `sizes` tells the
            browser which width to download at each breakpoint. */}
        <div className="relative aspect-video w-full max-w-[600px] overflow-hidden rounded-lg">
          <Image
            src="https://via.assets.so/game.png?id=2&w=1200&h=675"
            alt="Sample artwork filling its container"
            fill
            sizes="(max-width: 640px) 100vw, 600px"
            className="object-cover"
          />
        </div>
      </section>

      <section className="text-sm text-muted-foreground">
        <h2 className="font-semibold text-foreground">3. Static import</h2>
        <p>
          <code>import hero from &quot;@/public/hero.jpg&quot;</code> lets Next read the
          dimensions at build time and generate a blur placeholder
          (<code>placeholder=&quot;blur&quot;</code>). The file must exist in the repo.
        </p>
      </section>
    </main>
  );
}
