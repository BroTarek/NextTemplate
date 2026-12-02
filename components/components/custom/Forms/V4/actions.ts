'use client'

import { v4FormSchema, V4FormValues } from './schema'

export interface ServerActionResult {
  success: boolean
  message: string
  submittedData?: V4FormValues
  errors?: Record<string, string[]>
}

export async function submitV4ApplicantForm(
  prevState: ServerActionResult | null,
  data: V4FormValues
): Promise<ServerActionResult> {
  // Simulate network latency for Server Action execution
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Server-side Zod Validation
  const validationResult = v4FormSchema.safeParse(data)

  if (!validationResult.success) {
    const formattedErrors = validationResult.error.flatten().fieldErrors
    return {
      success: false,
      message: 'Server-side Zod validation failed. Please check your inputs.',
      errors: formattedErrors,
    }
  }

  return {
    success: true,
    message: 'Form successfully validated & submitted via React 19 useActionState + Server Action!',
    submittedData: validationResult.data,
  }
}
