import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { getTranslations } from "next-intl/server";
import { getQueryClient } from "@/external_api/queryClient";
import { TableSkeleton } from "@/components/ui/skeleton";
import { getUsersPage } from "@/features/users/server";
import { userKeys } from "@/features/users/keys";
import { usersSearchParamsCache } from "@/features/users/search-params";
import { UsersTable } from "@/features/users/UsersTable";

/**
 * Server prefetch + client cache hand-off:
 *  1. parse the URL with the same nuqs parsers the client uses,
 *  2. prefetch that exact page into a per-request QueryClient,
 *  3. dehydrate it into the HTML; the client's useUsers() finds it in cache.
 * Later filter/page changes are fetched on the client (shallow URL updates).
 */
export default async function UsersPage({ searchParams }: PageProps<"/[locale]/users">) {
  const t = await getTranslations("Users");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Suspense fallback={<TableSkeleton />}>
        <PrefetchedUsers searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PrefetchedUsers({ searchParams }: { searchParams: PageProps<"/[locale]/users">["searchParams"] }) {
  const query = usersSearchParamsCache.parse(await searchParams);
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({ queryKey: userKeys.list(query), queryFn: () => getUsersPage(query) });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UsersTable />
    </HydrationBoundary>
  );
}
