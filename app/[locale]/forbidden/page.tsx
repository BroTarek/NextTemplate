import { ForbiddenView } from "@/components/auth/ForbiddenView";

/** Target of the proxy.ts rewrite when the user's role is too low for a route. */
export default function ForbiddenPage() {
  return <ForbiddenView />;
}
