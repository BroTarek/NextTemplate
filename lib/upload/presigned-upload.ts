/**
 * Direct-to-storage uploads with presigned URLs
 * =============================================
 *
 * Big files should not stream through Next.js or .NET (memory, timeouts,
 * bandwidth bills). Instead:
 *
 *   1. browser → POST /api/upload/presign { name, type, size }
 *        Next checks session, CSRF, rate limit, type and size, then asks .NET,
 *        which creates a short-lived signed PUT URL (S3 / Azure Blob SAS / R2)
 *        and a pending file record.
 *   2. browser → PUT <signed URL> (the file itself, straight to storage)
 *        axios reports real progress through onUploadProgress; AbortController
 *        cancels it.
 *   3. browser → POST /api/bff/files/{fileId}/complete
 *        .NET verifies the object exists (size, checksum), scans it for malware
 *        if required, and marks it ready.
 *
 * The signed URL only allows ONE PUT of ONE key for a few minutes, with the
 * content type fixed, so it is safe to hand to the browser.
 */
import axios from "axios";
import apiClient from "@/external_api/utils/axios";
import { CSRF_HEADER, getCsrfTokenFromDocument } from "@/lib/security/csrf";

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // keep in sync with the presign route
export const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf", "audio/mpeg", "application/zip"];

export interface PresignResponse {
  fileId: string;
  uploadUrl: string;
  /** Headers the storage provider requires on the PUT (e.g. x-ms-blob-type for Azure) */
  headers: Record<string, string>;
  expiresAt: string;
}

export interface UploadCallbacks {
  onProgress?: (percent: number, loaded: number, total: number) => void;
  signal?: AbortSignal;
}

export async function uploadFile(file: File, { onProgress, signal }: UploadCallbacks = {}): Promise<{ fileId: string }> {
  // 1. Ask for a signed URL
  const presignRes = await fetch("/api/upload/presign", {
    method: "POST",
    headers: { "content-type": "application/json", [CSRF_HEADER]: getCsrfTokenFromDocument() ?? "" },
    body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
    ...(signal && { signal }),
  });
  if (!presignRes.ok) {
    const { message } = (await presignRes.json().catch(() => ({}))) as { message?: string };
    throw new Error(message ?? `Could not start upload (${presignRes.status})`);
  }
  const presign = (await presignRes.json()) as PresignResponse;

  // 2. PUT straight to storage. Plain axios (not apiClient): no auth/CSRF headers
  //    must go to a third-party host, and the URL is already signed.
  await axios.put(presign.uploadUrl, file, {
    headers: { "Content-Type": file.type, ...presign.headers },
    ...(signal && { signal }),
    onUploadProgress: (event) => {
      const total = event.total ?? file.size;
      onProgress?.(Math.round((event.loaded / total) * 100), event.loaded, total);
    },
  });

  // 3. Tell .NET the upload is done (through the BFF: auth + CSRF handled by apiClient)
  await apiClient.post(`/files/${presign.fileId}/complete`, undefined, { ...(signal && { signal }) });
  return { fileId: presign.fileId };
}
