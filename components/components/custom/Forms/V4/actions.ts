'use server'
/**
 * FIXED: this file started with 'use client', so the "server-side Zod
 * validation" actually ran in the browser, where a user can skip it.
 * With 'use server' it now runs on the server, and the SAME schema
 * (./schema.ts, imported by the form AND this action) validates on both sides.
 *
 * Flow: client Zod (instant feedback) → server Zod (trust boundary) →
 * .NET (business rules) → any 422 mapped back onto the fields by the form.
 */
import { v4FormSchema, V4FormValues } from './schema'
import { dotnetFetch } from '@/lib/api/server'
import { ApiEnvelopeError } from '@/lib/api/envelope'
import { clientIp, limits, rateLimit } from '@/lib/security/rate-limit'
import { getSession } from '@/lib/auth/session'
import { z } from 'zod'

export interface ServerActionResult {
  success: boolean
  message: string
  submittedData?: V4FormValues
  /** Field path → messages. Zod paths or .NET ValidationProblemDetails keys. */
  errors?: Record<string, string[] | undefined> | undefined
}

export async function submitV4ApplicantForm(
  _prevState: ServerActionResult | null,
  data: V4FormValues
): Promise<ServerActionResult> {
  // 1. Rate limit (server actions are public POST endpoints)
  const session = await getSession()
  const rl = await rateLimit(`applicant:${session?.user.id ?? await clientIp()}`, limits.formSubmit)
  if (!rl.success) {
    return { success: false, message: 'Too many submissions. Please wait a minute.' }
  }

  // 2. Never trust the client: validate again with the shared schema
  const validationResult = v4FormSchema.safeParse(data)
  if (!validationResult.success) {
    return {
      success: false,
      message: 'Some fields are invalid. Please check the highlighted inputs.',
      errors: z.flattenError(validationResult.error).fieldErrors,
    }
  }

  // 3. Business rules live in .NET; its 422s come back as field errors
  try {
    await dotnetFetch('/applicants', { method: 'POST', body: validationResult.data })
  } catch (error) {
    if (error instanceof ApiEnvelopeError && error.isValidation) {
      return { success: false, message: error.message, errors: error.errors }
    }
    throw error
  }

  return {
    success: true,
    message: 'Application submitted.',
    submittedData: validationResult.data,
  }
}
