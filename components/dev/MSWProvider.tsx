"use client";

import { useEffect, useState, type ReactNode } from "react";

const enabled = process.env.NEXT_PUBLIC_API_MOCKING === "enabled";

/**
 * Starts the MSW browser worker before rendering children (otherwise the
 * first requests would race the worker and hit the real network).
 *
 * The dynamic import means msw is never part of the production bundle when
 * mocking is disabled (the condition is inlined at build time).
 */
export function MSWProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!enabled);

  useEffect(() => {
    if (!enabled) return;
    import("@/mocks/browser").then(({ worker }) =>
      worker
        .start({
          onUnhandledRequest: "bypass", // static assets, Next internals, Sentry
          quiet: false,
        })
        .then(() => setReady(true)),
    );
  }, []);

  return ready ? <>{children}</> : null;
}
