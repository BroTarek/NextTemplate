"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import type { FlagName, FlagValues } from "./definitions";

const FlagsContext = createContext<Partial<FlagValues>>({});

/** Receives flags evaluated on the server (lib/flags/server.ts) for this user. */
export function FlagsProvider({ flags, children }: { flags: FlagValues; children: ReactNode }) {
  return <FlagsContext.Provider value={flags}>{children}</FlagsContext.Provider>;
}

export function useFlags(): Partial<FlagValues> {
  return useContext(FlagsContext);
}

/** Records an exposure event, so experiments can be analysed per variant. */
export function useFlag(name: FlagName): boolean {
  const value = useFlags()[name] === true;
  useEffect(() => {
    track("feature_flag_exposed", { flag: name, variant: value });
  }, [name, value]);
  return value;
}

/** <Feature flag="exports" fallback={null}><ExportMenu /></Feature> */
export function Feature({ flag, fallback = null, children }: { flag: FlagName; fallback?: ReactNode; children: ReactNode }) {
  return useFlag(flag) ? <>{children}</> : <>{fallback}</>;
}
