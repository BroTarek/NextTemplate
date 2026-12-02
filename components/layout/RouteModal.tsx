"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";

/**
 * A dialog whose "close" is browser Back. Used by intercepted routes:
 * the URL already changed to /users/42, so closing must restore /users.
 */
export function RouteModal({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Dialog open onClose={() => router.back()} title={title}>
      {children}
    </Dialog>
  );
}
