/**
 * The response envelope agreed with the .NET API
 * ==============================================
 *
 * Every .NET endpoint returns the same shape, so the frontend handles success,
 * pagination and errors in one place:
 *
 *   200 { "success": true,  "data": {...},  "message": "OK", "meta": { "page": 1, ... } }
 *   4xx { "success": false, "data": null,   "message": "Email already used",
 *         "errors": { "Email": ["Email already used"] }, "traceId": "00-ab12..." }
 *
 * 422 / 400 validation errors follow ASP.NET's ValidationProblemDetails
 * (`errors` keyed by PascalCase property path, e.g. "Skills[0].Name").
 * lib/forms/server-errors.ts maps those keys onto react-hook-form fields.
 */
import { z } from "zod";

export const paginationMetaSchema = z.object({
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
  totalPages: z.number().int(),
});
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export const validationErrorsSchema = z.record(z.string(), z.array(z.string()));
export type ValidationErrors = z.infer<typeof validationErrorsSchema>;

/** Build the envelope schema for a given `data` schema. */
export function apiResponseSchema<T extends z.ZodType>(data: T) {
  return z.object({
    success: z.boolean(),
    data: data.nullable(),
    message: z.string().optional(),
    errors: validationErrorsSchema.optional(),
    meta: paginationMetaSchema.optional(),
    traceId: z.string().optional(),
  });
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string;
  errors?: ValidationErrors;
  meta?: PaginationMeta;
  traceId?: string;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Thrown when the envelope says success=false (or the HTTP status is not 2xx). */
export class ApiEnvelopeError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: ValidationErrors,
    public traceId?: string,
  ) {
    super(message);
    this.name = "ApiEnvelopeError";
  }
  get isValidation() {
    return this.status === 400 || this.status === 422;
  }
}

export function unwrap<T>(status: number, body: ApiResponse<T>): T {
  if (status >= 400 || !body.success || body.data === null) {
    throw new ApiEnvelopeError(status, body.message ?? `Request failed (${status})`, body.errors, body.traceId);
  }
  return body.data;
}
