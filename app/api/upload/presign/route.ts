import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dotnetFetch } from "@/lib/api/server";
import { getSession } from "@/lib/auth/session";
import { assertCsrf, CsrfError } from "@/lib/security/csrf";
import { limits, rateLimit } from "@/lib/security/rate-limit";
import { ALLOWED_TYPES, MAX_UPLOAD_BYTES, type PresignResponse } from "@/lib/upload/presigned-upload";

const bodySchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(ALLOWED_TYPES as [string, ...string[]]),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});

/** Step 1 of a direct upload: validate, then let .NET sign a one-time PUT URL. */
export async function POST(request: NextRequest) {
  try {
    assertCsrf(request);
  } catch (e) {
    if (e instanceof CsrfError) return NextResponse.json({ message: e.message }, { status: 403 });
    throw e;
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const rl = await rateLimit(`upload:${session.user.id}`, limits.upload);
  if (!rl.success) {
    return NextResponse.json(
      { message: "Too many uploads" },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } },
    );
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid file", errors: z.flattenError(parsed.error).fieldErrors }, { status: 422 });
  }

  // The client-reported type/size are hints: .NET pins Content-Type and a
  // max Content-Length into the signature, and re-checks the stored object.
  const presign = await dotnetFetch<PresignResponse>("/files/presign", {
    method: "POST",
    body: { fileName: parsed.data.name, contentType: parsed.data.type, size: parsed.data.size },
  });
  return NextResponse.json(presign);
}
