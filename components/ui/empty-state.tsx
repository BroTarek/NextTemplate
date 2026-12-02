import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * What a list shows when it has nothing to show. Always explain WHY it is
 * empty and offer the next step ("Create your first field", "Clear filters").
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-10 text-center", className)}>
      {icon && <div className="text-muted-foreground" aria-hidden="true">{icon}</div>}
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
