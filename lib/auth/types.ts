import type { Role, UserAttributes } from "@/lib/authz/types";

export interface SessionUser extends UserAttributes {
  email: string;
  name: string;
  role: Role;
  tenantId?: string | undefined;
}

export interface Session {
  user: SessionUser;
  /** Epoch seconds when the access token expires */
  expiresAt: number;
}

/** What the .NET auth endpoints return inside ApiResponse<T>.data */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds
}

export type LoginResult =
  | ({ mfaRequired?: false } & AuthTokens)
  | { mfaRequired: true; mfaTicket: string };

/** Shape returned by login/MFA server actions to useActionState */
export interface AuthFormState {
  error?: string;
  /** Neutral confirmation (e.g. "if an account exists, we sent a link") */
  success?: string;
  fieldErrors?: Record<string, string[] | undefined> | undefined;
  /** Echo back non-secret values so the form keeps them after an error */
  values?: { email?: string };
}
