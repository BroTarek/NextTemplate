/**
 * One entry point for every authorization check, used by:
 *   - proxy.ts          (route-level: can this role open /admin?)
 *   - server components (data-level: should this page load audit data?)
 *   - server actions    (mutation-level: the ONLY check that truly protects data)
 *   - <Can> on the client (UI-level: hide buttons the user cannot use)
 *
 * The UI check is a convenience, never security: the .NET API and the
 * server actions must enforce the same rules.
 */
import { evaluateAbac } from "./abac";
import { hasPermission } from "./rbac";
import type { Action, EnvironmentAttributes, ResourceAttributes, ResourceType, UserAttributes } from "./types";

export * from "./types";
export { hasPermission, hasRole, isRole, ROLE_PERMISSIONS } from "./rbac";
export { evaluateAbac, policies } from "./abac";

export const defaultEnvironment = (): EnvironmentAttributes => ({
  ipAddress: "",
  isVpnActive: false,
  timeOfDay: new Date().getHours(),
  deviceHealth: "secure",
});

/**
 * 1. RBAC: does the role have `type:action` at all? If not → denied.
 * 2. ABAC: if a specific resource is given, a policy must also allow it
 *    (and no deny policy may match). Without a resource, RBAC decides.
 */
export function can(
  user: UserAttributes | null | undefined,
  action: Action,
  resourceType: ResourceType,
  resource?: ResourceAttributes,
  environment: EnvironmentAttributes = defaultEnvironment(),
): boolean {
  if (!user) return false;
  if (!hasPermission(user.role, `${resourceType}:${action}`)) return false;
  if (!resource) return true;
  return evaluateAbac({ user, resource, environment, action }).granted;
}
