import { ForbiddenView } from "@/components/auth/ForbiddenView";

/** Rendered with HTTP 403 when server code calls forbidden() (lib/auth/session.ts). */
export default function Forbidden() {
  return <ForbiddenView />;
}
