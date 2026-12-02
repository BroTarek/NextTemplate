import type { Metadata } from "next";
import { getUser } from "@/features/users/server";
import { UserProfile } from "@/features/users/UserProfile";

export async function generateMetadata({ params }: PageProps<"/[locale]/users/[id]">): Promise<Metadata> {
  const { id } = await params;
  const user = await getUser(id); // de-duplicated with the page's call (same request)
  return { title: user.name };
}

/** Full page version of the user profile (direct link, refresh, new tab). */
export default async function UserPage({ params }: PageProps<"/[locale]/users/[id]">) {
  const { id } = await params;
  const user = await getUser(id);
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{user.name}</h1>
      <UserProfile user={user} />
    </article>
  );
}
