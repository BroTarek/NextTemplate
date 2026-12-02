"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { onlineManager } from "@tanstack/react-query";
import { announce } from "@/components/a11y/LiveAnnouncer";
import { useOnlineStatus } from "./useOnlineStatus";

/**
 * Tells users when they lose connection. TanStack Query already pauses
 * queries/mutations while offline (onlineManager) and resumes them on
 * reconnect, so nothing is lost; this banner just explains the pause.
 */
export function OfflineBanner() {
  const t = useTranslations("Common");
  const online = useOnlineStatus();
  const wasOffline = useRef(false);

  useEffect(() => {
    onlineManager.setOnline(online);
    if (!online) {
      wasOffline.current = true;
      announce(t("offline"), "assertive");
    } else if (wasOffline.current) {
      announce(t("backOnline"));
    }
  }, [online, t]);

  if (online) return null;
  return (
    <div role="status" className="bg-warning px-4 py-2 text-center text-sm text-black">
      {t("offline")}
    </div>
  );
}
