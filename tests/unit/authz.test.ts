// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ROLE_PERMISSIONS, can, evaluateAbac, hasPermission, hasRole, type ResourceAttributes, type UserAttributes } from "@/lib/authz";

const user = (overrides: Partial<UserAttributes> = {}): UserAttributes => ({
  id: "u1",
  role: "editor",
  department: "hr",
  clearanceLevel: 2,
  isMfaEnabled: true,
  ...overrides,
});

const doc = (overrides: Partial<ResourceAttributes> = {}): ResourceAttributes => ({
  id: "d1",
  type: "document",
  ownerId: "u1",
  department: "hr",
  classification: "internal",
  ...overrides,
});

const secureEnv = { ipAddress: "10.0.0.1", isVpnActive: true, timeOfDay: 10, deviceHealth: "secure" as const };

describe("RBAC", () => {
  it("roles inherit everything below them", () => {
    for (const permission of ROLE_PERMISSIONS.viewer) expect(hasPermission("admin", permission)).toBe(true);
    for (const permission of ROLE_PERMISSIONS.editor) expect(hasPermission("manager", permission)).toBe(true);
  });

  it("lower roles do not get higher permissions", () => {
    expect(hasPermission("viewer", "users:update")).toBe(false);
    expect(hasPermission("manager", "users:delete")).toBe(false);
    expect(hasPermission("admin", "users:delete")).toBe(true);
  });

  it("hasRole compares positions in the hierarchy", () => {
    expect(hasRole("manager", "editor")).toBe(true);
    expect(hasRole("editor", "manager")).toBe(false);
  });
});

describe("ABAC", () => {
  it("owners with MFA can update their own document", () => {
    expect(can(user(), "update", "document", doc(), secureEnv)).toBe(true);
  });

  it("owners WITHOUT MFA cannot", () => {
    expect(can(user({ isMfaEnabled: false }), "update", "document", doc(), secureEnv)).toBe(false);
  });

  it("someone else's document cannot be updated even by an editor", () => {
    expect(can(user({ id: "u2" }), "update", "document", doc(), secureEnv)).toBe(false);
  });

  it("confidential documents need same department, clearance ≥ 3 and VPN", () => {
    const confidential = doc({ classification: "confidential" });
    expect(can(user({ clearanceLevel: 3 }), "view", "document", confidential, secureEnv)).toBe(true);
    expect(can(user({ clearanceLevel: 2 }), "view", "document", confidential, secureEnv)).toBe(false);
    expect(can(user({ clearanceLevel: 3 }), "view", "document", confidential, { ...secureEnv, isVpnActive: false })).toBe(false);
  });

  it("deny policies win over allow policies", () => {
    const decision = evaluateAbac({
      user: user({ role: "admin" }),
      resource: doc(),
      environment: { ...secureEnv, deviceHealth: "compromised" },
      action: "update",
    });
    expect(decision).toMatchObject({ granted: false, deniedBy: "Compromised device lockout" });
  });

  it("RBAC is checked first: no permission, no ABAC evaluation", () => {
    expect(can(user({ role: "viewer" }), "update", "document", doc(), secureEnv)).toBe(false);
  });

  it("null user is always denied", () => {
    expect(can(null, "view", "users")).toBe(false);
  });
});
