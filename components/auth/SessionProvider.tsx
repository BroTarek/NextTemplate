"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Session } from "@/lib/auth/types";

const SessionContext = createContext<Session | null>(null);

/**
 * Makes the server-verified session available to client components.
 * The root layout does: <SessionProvider session={await getSession()}>.
 * Only the decoded user is passed, never the token.
 */
export function SessionProvider({ session, children }: { session: Session | null; children: ReactNode }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession(): Session | null {
  return useContext(SessionContext);
}

/** For components that only render inside protected layouts. */
export function useRequiredSession(): Session {
  const session = useSession();
  if (!session) throw new Error("useRequiredSession used outside an authenticated layout");
  return session;
}
