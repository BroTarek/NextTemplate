"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** "alertdialog" for destructive confirmations (screen readers announce urgency) */
  role?: "dialog" | "alertdialog";
  className?: string;
}

/**
 * Accessible modal built on the native <dialog> element + showModal().
 *
 * The browser gives us, for free and correctly:
 *  - a focus trap (Tab cycles inside the dialog),
 *  - Escape to close (the "cancel" event),
 *  - the rest of the page made inert (not clickable, hidden from screen readers),
 *  - rendering in the top layer (no z-index wars).
 *
 * We add: aria-labelledby/-describedby, focus restoration to the element that
 * opened the dialog, scroll lock, and closing on backdrop click.
 */
export function Dialog({ open, onClose, title, description, children, footer, role = "dialog", className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement;
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => {
      document.documentElement.style.overflow = "";
      // WCAG 2.4.3: return focus where the user was.
      (opener.current as HTMLElement | null)?.focus?.();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(e) => {
        e.preventDefault(); // let React state drive closing
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // click on the ::backdrop area
      }}
      className={cn(
        "m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border bg-popover p-0 text-popover-foreground shadow-xl",
        "backdrop:bg-black/50 backdrop:backdrop-blur-sm",
        className,
      )}
    >
      <div className="space-y-4 p-6">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        {description && <p id={descriptionId} className="text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
      {footer && <div className="flex justify-end gap-2 border-t px-6 py-4">{footer}</div>}
    </dialog>
  );
}
