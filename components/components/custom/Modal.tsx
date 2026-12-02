"use client";
/**
 * Legacy Modal API (isModalOpen / onClose / children), now accessible.
 *
 * What was wrong with the previous version:
 *  - no role="dialog" / aria-modal / accessible name → screen readers did not
 *    know a dialog opened;
 *  - no Escape key and no focus trap → keyboard users could Tab behind it;
 *  - focus was not returned to the button that opened it;
 *  - the mousedown/touchstart listeners were added on every render and never
 *    removed (memory leak + onClose firing many times);
 *  - a console.log on every outside click.
 *
 * It now delegates to components/ui/dialog.tsx (native <dialog> + showModal()),
 * which handles all of the above.
 */
import type { ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";

type ModalProps = {
  children: ReactNode;
  isModalOpen: boolean;
  onClose: () => void;
  /** Accessible name announced when the modal opens. Required for a11y. */
  title?: string;
};

const Modal = ({ children, isModalOpen, onClose, title = "Dialog" }: ModalProps) => (
  <Dialog
    open={isModalOpen}
    onClose={onClose}
    title={title}
    footer={
      <button type="button" onClick={onClose} className="rounded-md border px-3 py-1.5 hover:bg-muted">
        Close
      </button>
    }
  >
    {children}
  </Dialog>
);

export default Modal;
