import { RouteModal } from "@/components/layout/RouteModal";
import { getUser } from "@/features/users/server";
import { UserProfile } from "@/features/users/UserProfile";

/**
 * INTERCEPTING route: "(.)users/[id]" intercepts navigations to /users/[id]
 * that happen INSIDE the app (clicking a row in the users table) and renders
 * this instead, into the @modal slot, on top of the list.
 *
 * "(.)" = same level as the @modal slot's parent; (..) would be one level up.
 * A direct visit / refresh to /users/42 skips interception → users/[id]/page.tsx.
 */
export default async function UserModal({ params }: PageProps<"/[locale]/users/[id]">) {
  const { id } = await params;
  const user = await getUser(id);
  return (
    <RouteModal title={user.name}>
      <UserProfile user={user} />
    </RouteModal>
  );
}
