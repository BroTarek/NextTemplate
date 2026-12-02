import { getFormatter, getTranslations } from "next-intl/server";
import type { User } from "./types";

/** Shared by the full page (/users/[id]) and the intercepted modal. */
export async function UserProfile({ user }: { user: User }) {
  const t = await getTranslations("Users");
  const format = await getFormatter();
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      <dt className="text-muted-foreground">{t("email")}</dt>
      <dd><bdi>{user.email}</bdi></dd>
      <dt className="text-muted-foreground">{t("role")}</dt>
      <dd className="capitalize">{user.role}</dd>
      <dt className="text-muted-foreground">{t("createdAt")}</dt>
      <dd>{format.dateTime(new Date(user.createdAt), "short")}</dd>
      {user.lastSeenAt && (
        <>
          <dt className="text-muted-foreground">·</dt>
          <dd>{t("lastSeen", { when: format.relativeTime(new Date(user.lastSeenAt)) })}</dd>
        </>
      )}
    </dl>
  );
}
