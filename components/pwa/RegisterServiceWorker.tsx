"use client";

import { useEffect } from "react";
import { useFlag } from "@/lib/flags/FlagsProvider";

/** Registers /sw.js in production when the "pwaOffline" release flag is on. */
export function RegisterServiceWorker() {
  const enabled = useFlag("pwaOffline");
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    if (enabled) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    } else {
      // Flag turned off → remove any worker installed earlier (instant rollback).
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    }
  }, [enabled]);
  return null;
}
