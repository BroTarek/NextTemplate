/**
 * Authorization types (restored from the RBAC/ABAC branches; they were
 * accidentally deleted in the Real-Time commit c7d6acb).
 */
export type Action = "create" | "view" | "update" | "delete" | "manage" | "export";
export type ResourceType = "post" | "users" | "document" | "fields" | "audit" | "admin";

export const ROLES = ["viewer", "editor", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];

/** "users:delete", "audit:view"… */
export type Permission = `${ResourceType}:${Action}`;

// ── ABAC attributes ─────────────────────────────────────────
export interface UserAttributes {
  id: string;
  role: Role;
  department: string;
  clearanceLevel: number;
  isMfaEnabled: boolean;
}

export interface ResourceAttributes {
  id: string;
  type: ResourceType;
  ownerId: string;
  department: string;
  classification: "public" | "internal" | "confidential" | "secret";
}

export interface EnvironmentAttributes {
  ipAddress: string;
  isVpnActive: boolean;
  timeOfDay: number; // 0–23
  deviceHealth: "secure" | "at-risk" | "compromised";
}

export interface AuthorizationContext {
  user: UserAttributes;
  resource: ResourceAttributes;
  environment: EnvironmentAttributes;
  action: Action;
}

export interface ABACPolicy {
  name: string;
  description: string;
  action: Action | Action[];
  resourceType: ResourceType | ResourceType[];
  /** "allow" grants when evaluate() is true; "deny" blocks when evaluate() is true. */
  effect: "allow" | "deny";
  evaluate: (context: AuthorizationContext) => boolean;
}
