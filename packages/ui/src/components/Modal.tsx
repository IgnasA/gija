"use client";

import { useEffect, useId, type ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  /** Called on Escape, scrim click and the close button. */
  onClose: () => void;
  /** Required. Rendered as the dialog's accessible name. */
  title: string;
  children?: ReactNode;
  /** Actions, usually one or two Buttons. */
  footer?: ReactNode;
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="gija-modal__scrim" onClick={onClose}>
      <div className="gija-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <div className="gija-modal__header">
          <h2 id={titleId} className="gija-modal__title">
            {title}
          </h2>
          <button type="button" className="gija-modal__close" aria-label="Close" onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="gija-modal__body">{children}</div>
        {footer && <div className="gija-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
