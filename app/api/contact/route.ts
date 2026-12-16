import { contactSchema, toFieldErrors } from "@/components/contact/contactSchema";

/**
 * Demo endpoint for the contact form. Re-validates on the server with the same
 * schema (never trust the client) and returns 422 with per-field errors.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ errors: toFieldErrors(parsed.error) }, { status: 422 });
  }

  // A real app would send an email / store the message here.
  return Response.json({ ok: true }, { status: 201 });
}
