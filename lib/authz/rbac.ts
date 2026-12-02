/**
 * Role-based access control (RBAC)
 *
 * Answers coarse questions: "can a manager ever delete users?"
 * Roles are hierarchical: every role inherits the permissions of the roles
 * below it, so the table only lists what each level ADDS.
 */
import { ROLES, type Permission, type Role } from "./types";

const ADDED_PERMISSIONS: Record<Role, Permission[]> = {
  viewer: ["post:view", "document:view", "users:view", "fields:view"],
  editor: ["post:create", "post:update", "document:create", "document:update", "fields:create", "fields:update"],
  manager: ["users:update", "users:export", "post:delete", "document:delete", "fields:delete", "audit:view"],
  admin: ["users:create", "users:delete", "users:manage", "admin:view", "admin:manage", "audit:export"],
};

/** Fully expanded permissions per role, computed once. */
export const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = Object.fromEntries(
  ROLES.map((role, index) => [
    role,
    new Set(ROLES.slice(0, index + 1).flatMap((r) => ADDED_PERMISSIONS[r])),
  ]),
) as unknown as Record<Role, ReadonlySet<Permission>>;

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

/** hasRole("manager", "editor") → true (manager is at least editor). */
export function hasRole(userRole: Role, minimumRole: Role): boolean {
  return ROLES.indexOf(userRole) >= ROLES.indexOf(minimumRole);
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}
