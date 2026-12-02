"use client";

import { useOptimistic, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleFavoriteAction } from "./actions";

/**
 * Optimistic UI with React 19's useOptimistic (the server-action flavour).
 *
 * `optimistic` shows the new value instantly while the action runs inside a
 * transition. When the transition ends, React drops the optimistic value and
 * shows the real prop again: the server's answer if it succeeded, the old
 * value if it failed. Rollback is automatic.
 *
 * Use this for small toggles inside server-rendered UI; use TanStack's
 * onMutate (features/users/hooks.ts) when the data lives in the query cache.
 */
export function FavoriteButton({
  userId,
  isFavorite,
  onChanged,
}: {
  userId: string;
  isFavorite: boolean;
  /** e.g. invalidate TanStack queries that also show this value */
  onChanged?: () => void;
}) {
  const t = useTranslations("Users");
  const [optimistic, setOptimistic] = useOptimistic(isFavorite);
  const [, startTransition] = useTransition();

  return (
    <button
      type="button"
      aria-pressed={optimistic}
      aria-label={optimistic ? t("unfavorite") : t("favorite")}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await toggleFavoriteAction(userId, !optimistic);
          onChanged?.();
        })
      }
      className="rounded p-1 text-lg hover:bg-muted"
    >
      <span aria-hidden="true">{optimistic ? "★" : "☆"}</span>
    </button>
  );
}
