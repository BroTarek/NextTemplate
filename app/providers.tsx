"use client";

import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { getQueryClient } from "@/external_api/queryClient";
import { GlobalErrorModal } from "@/external_api/ErrorModal";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { ConfirmProvider } from "@/components/ui/confirm-dialog";
import { Toaster } from "@/components/ui/toast";
import { LiveAnnouncer } from "@/components/a11y/LiveAnnouncer";
import { MSWProvider } from "@/components/dev/MSWProvider";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { ConsentManager } from "@/components/privacy/ConsentManager";
import { WebVitals } from "@/components/perf/WebVitals";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";
import { FlagsProvider } from "@/lib/flags/FlagsProvider";
import { TenantProvider } from "@/lib/tenant/TenantProvider";
import type { FlagValues } from "@/lib/flags/definitions";
import type { Session } from "@/lib/auth/types";
import type { TenantConfig } from "@/lib/tenant/resolve";

interface ProvidersProps {
  children: ReactNode;
  session: Session | null;
  flags: FlagValues;
  tenant: TenantConfig | null;
  nonce?: string | undefined;
}

/**
 * Every client-side provider, in dependency order (outer → inner).
 * Server-derived values (session, flags, tenant, CSP nonce) are computed once
 * per request in app/layout.tsx and passed in as props.
 *
 *   MSW            must start before anything fetches
 *   Theme          next-themes (CSP nonce for its anti-flash script)
 *   Tenant         brand token, logo
 *   Session/Flags  who is this, what can they see
 *   Query          server-state cache (one per tab; per request on the server)
 *   Nuqs           URL state
 *   Confirm        promise-based confirm dialog
 *   Analytics      page views, identify (sending is gated by ConsentManager)
 */
export function Providers({ children, session, flags, tenant, nonce }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <MSWProvider>
      <ThemeProvider nonce={nonce}>
        <TenantProvider tenant={tenant}>
          <SessionProvider session={session}>
            <FlagsProvider flags={flags}>
              <QueryClientProvider client={queryClient}>
                <NuqsAdapter>
                  <ConfirmProvider>
                    <AnalyticsProvider>
                      {children}
                      <GlobalErrorModal />
                      <Toaster />
                      <ConsentManager />
                      <LiveAnnouncer />
                      <WebVitals />
                      <RegisterServiceWorker />
                    </AnalyticsProvider>
                  </ConfirmProvider>
                </NuqsAdapter>
                {process.env.NODE_ENV === "development" && <ReactQueryDevtools buttonPosition="bottom-left" />}
              </QueryClientProvider>
            </FlagsProvider>
          </SessionProvider>
        </TenantProvider>
      </ThemeProvider>
    </MSWProvider>
  );
}
