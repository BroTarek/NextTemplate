"use client";

import type { ReactNode } from "react";
import { can, type Action, type ResourceAttributes, type ResourceType } from "@/lib/authz";
import { useSession } from "./SessionProvider";

interface CanProps {
  I: Action;
  a: ResourceType;
  /** A specific record: enables ABAC rules (ownership, department, classification…) */
  this?: ResourceAttributes;
  /** Rendered when access is denied (e.g. a disabled button with a tooltip). */
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Permission-aware UI:
 *
 *   <Can I="delete" a="users">
 *     <DeleteButton />
 *   </Can>
 *
 *   <Can I="update" a="document" this={doc} fallback={<Button disabled>Edit</Button>}>
 *     <Button>Edit</Button>
 *   </Can>
 *
 * This only hides UI. The server action / .NET endpoint must check again.
 */
export function Can({ I: action, a: resourceType, this: resource, fallback = null, children }: CanProps) {
  const session = useSession();
  return can(session?.user, action, resourceType, resource) ? <>{children}</> : <>{fallback}</>;
}

/** Hook form for logic: `const canExport = usePermission("export", "users")`. */
export function usePermission(action: Action, resourceType: ResourceType, resource?: ResourceAttributes): boolean {
  const session = useSession();
  return can(session?.user, action, resourceType, resource);
}
