/**
 * Server validation errors → react-hook-form fields
 * =================================================
 *
 * Client-side Zod catches typos instantly, but only the server knows things
 * like "this email is already registered" or "position is closed". Those come
 * back as ASP.NET ValidationProblemDetails (400/422):
 *
 *   { "title": "One or more validation errors occurred.",
 *     "errors": { "Email": ["Email already in use"],
 *                 "Skills[0].Name": ["Unknown skill"],
 *                 "": ["Applications are closed"] } }
 *
 * or from our own server actions as Zod `flattenError().fieldErrors`
 * ({ email: ["..."] }). applyServerErrors() puts each message on the matching
 * input, so it renders exactly like a client-side error, and focuses the
 * first invalid field.
 */
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { HttpError } from "@/external_api/errors/HttpError";
import { ApiEnvelopeError } from "@/lib/api/envelope";

export type ServerFieldErrors = Record<string, string[] | undefined>;

/** "Skills[0].Name" → "skills.0.name"; "Address.ZipCode" → "address.zipCode" */
export function dotnetPathToFieldPath(key: string): string {
  return key
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean)
    .map((segment) => (/^\d+$/.test(segment) ? segment : segment.charAt(0).toLowerCase() + segment.slice(1)))
    .join(".");
}

/** Keys that are not about one field ("", "$", "General") become a form-level error. */
const FORM_LEVEL_KEYS = new Set(["", "$", "general", "_form", "root"]);

export interface ApplyResult {
  /** Field paths that received an error, in server order */
  applied: string[];
  /** Messages with no matching field: show them in a banner */
  formErrors: string[];
}

export function applyServerErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  errors: ServerFieldErrors | undefined,
  options: { knownFields?: readonly string[]; focus?: boolean } = {},
): ApplyResult {
  const result: ApplyResult = { applied: [], formErrors: [] };
  if (!errors) return result;

  for (const [rawKey, messages] of Object.entries(errors)) {
    if (!messages?.length) continue;
    const path = dotnetPathToFieldPath(rawKey);
    const isKnown = !options.knownFields || options.knownFields.some((f) => path === f || path.startsWith(`${f}.`));

    if (FORM_LEVEL_KEYS.has(rawKey.toLowerCase()) || !isKnown) {
      result.formErrors.push(...messages);
      continue;
    }
    setError(path as Path<T>, { type: "server", message: messages.join(" ") }, {
      shouldFocus: options.focus !== false && result.applied.length === 0,
    });
    result.applied.push(path);
  }

  if (result.formErrors.length) {
    setError("root.serverError" as Path<T>, { type: "server", message: result.formErrors.join(" ") });
  }
  return result;
}

/** Pull field errors out of whatever the API layer threw. */
export function extractServerErrors(error: unknown): ServerFieldErrors | undefined {
  if (error instanceof ApiEnvelopeError) return error.errors;
  if (error instanceof HttpError && (error.status === 400 || error.status === 422)) {
    const data = error.data as { errors?: ServerFieldErrors } | undefined;
    return data?.errors;
  }
  return undefined;
}
