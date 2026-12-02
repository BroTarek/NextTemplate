/**
 * Attribute-based access control (ABAC)
 *
 * Answers fine-grained questions about ONE resource:
 * "can Sara update THIS document?" depends on who owns it, its
 * classification, her department, her clearance, MFA, VPN, time of day…
 *
 * Evaluation: deny policies win; otherwise at least one allow policy must match.
 */
import type { ABACPolicy, AuthorizationContext } from "./types";

export const policies: ABACPolicy[] = [
  {
    name: "Compromised device lockout",
    description: "Nobody can change anything from a compromised device",
    effect: "deny",
    action: ["create", "update", "delete", "manage"],
    resourceType: ["post", "users", "document", "fields", "admin"],
    evaluate: ({ environment }) => environment.deviceHealth === "compromised",
  },
  {
    name: "Admin super access",
    description: "Admins can do anything if their device is secure and VPN is active",
    effect: "allow",
    action: ["create", "view", "update", "delete", "manage", "export"],
    resourceType: ["post", "users", "document", "fields", "audit", "admin"],
    evaluate: ({ user, environment }) =>
      user.role === "admin" && environment.deviceHealth === "secure" && environment.isVpnActive,
  },
  {
    name: "Owner update access",
    description: "Users can update or delete resources they own, provided MFA is enabled",
    effect: "allow",
    action: ["update", "delete"],
    resourceType: ["post", "document"],
    evaluate: ({ user, resource }) => user.id === resource.ownerId && user.isMfaEnabled,
  },
  {
    name: "Departmental confidential access",
    description: "Confidential resources: same department, clearance ≥ 3, on VPN",
    effect: "allow",
    action: ["view"],
    resourceType: ["post", "document"],
    evaluate: ({ user, resource, environment }) =>
      resource.classification === "confidential" &&
      user.department === resource.department &&
      user.clearanceLevel >= 3 &&
      environment.isVpnActive,
  },
  {
    name: "Internal view access",
    description: "Internal resources can be viewed by anyone in the same department",
    effect: "allow",
    action: ["view"],
    resourceType: ["post", "document", "users"],
    evaluate: ({ user, resource }) =>
      resource.classification === "internal" && user.department === resource.department,
  },
  {
    name: "Public view access",
    description: "Public resources can be viewed by anyone during office hours",
    effect: "allow",
    action: ["view"],
    resourceType: ["post", "document", "users", "fields"],
    evaluate: ({ resource, environment }) =>
      resource.classification === "public" && environment.timeOfDay >= 8 && environment.timeOfDay <= 18,
  },
];

const asArray = <T,>(v: T | T[]) => (Array.isArray(v) ? v : [v]);

export interface AbacDecision {
  granted: boolean;
  matchedPolicies: string[];
  deniedBy?: string;
}

export function evaluateAbac(context: AuthorizationContext, rules = policies): AbacDecision {
  const applicable = rules.filter(
    (p) => asArray(p.action).includes(context.action) && asArray(p.resourceType).includes(context.resource.type),
  );

  const deny = applicable.find((p) => p.effect === "deny" && p.evaluate(context));
  if (deny) return { granted: false, matchedPolicies: [deny.name], deniedBy: deny.name };

  const matched = applicable.filter((p) => p.effect === "allow" && p.evaluate(context)).map((p) => p.name);
  return { granted: matched.length > 0, matchedPolicies: matched };
}
