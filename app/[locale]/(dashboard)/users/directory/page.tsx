import { Suspense } from "react";
import { TableSkeleton } from "@/components/ui/skeleton";
import { UserDirectory } from "@/features/users/UserDirectory";

/** /users/directory: infinite scrolling + virtualized rendering of all users. */
export default function UserDirectoryPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Directory</h1>
      {/* nuqs reads search params on the client → needs a Suspense boundary */}
      <Suspense fallback={<TableSkeleton />}>
        <UserDirectory />
      </Suspense>
    </div>
  );
}
