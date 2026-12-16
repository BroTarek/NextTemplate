import { z } from "zod";

/** Shared by the client form and the API route, so both enforce the same rules. */
export const TOPICS = ["general", "support", "sales"] as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  topic: z.enum(TOPICS, { error: "Choose a topic" }),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be at most 1000 characters"),
  consent: z.literal(true, { error: "You must agree before sending" }),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type FieldErrors = Partial<Record<ContactField, string>>;

/** Turns a failed parse into one message per field (the first one). */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const flat = z.flattenError(error).fieldErrors as Partial<Record<ContactField, string[]>>;
  const out: FieldErrors = {};
  for (const [field, messages] of Object.entries(flat) as [ContactField, string[] | undefined][]) {
    if (messages?.[0]) out[field] = messages[0];
  }
  return out;
}
