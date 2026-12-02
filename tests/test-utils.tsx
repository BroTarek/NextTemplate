import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import messages from "@/messages/en.json";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { ConfirmProvider } from "@/components/ui/confirm-dialog";
import type { Role } from "@/lib/authz/types";
import type { Session } from "@/lib/auth/types";

export function makeSession(role: Role = "manager", overrides: Partial<Session["user"]> = {}): Session {
  return {
    expiresAt: Math.floor(Date.now() / 1000) + 900,
    user: {
      id: "1",
      email: `${role}@example.com`,
      name: "Test User",
      role,
      department: "it",
      clearanceLevel: 3,
      isMfaEnabled: true,
      ...overrides,
    },
  };
}

interface Options extends Omit<RenderOptions, "wrapper"> {
  session?: Session | null;
  /** Initial URL search params, e.g. "?q=sara&page=2" */
  searchParams?: string;
  queryClient?: QueryClient;
}

/**
 * Render with every provider a real page has (i18n, React Query, session,
 * confirm dialog, URL state). Each test gets a fresh QueryClient with retries
 * off so failures surface immediately.
 */
export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const {
    session = makeSession(),
    searchParams = "",
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } }),
    ...rest
  } = options;

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <NextIntlClientProvider locale="en" messages={messages} timeZone="Africa/Cairo">
        <QueryClientProvider client={queryClient}>
          <SessionProvider session={session}>
            <NuqsTestingAdapter searchParams={searchParams}>
              <ConfirmProvider>{children}</ConfirmProvider>
            </NuqsTestingAdapter>
          </SessionProvider>
        </QueryClientProvider>
      </NextIntlClientProvider>
    );
  }

  return { queryClient, ...render(ui, { wrapper: Wrapper, ...rest }) };
}
