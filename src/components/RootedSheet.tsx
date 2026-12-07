import React, { cloneElement, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface RootedSheetProps {
  ariaLabel?: string;
  labelledBy?: string;
  title?: React.ReactNode;
  showClose?: boolean;
  closeLabel?: string;
  footer?: React.ReactNode;
  onClose: () => void;
  children: React.ReactElement<React.HTMLAttributes<HTMLDivElement>>;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const RootedSheet: React.FC<RootedSheetProps> = ({
  ariaLabel,
  labelledBy,
  title,
  showClose = true,
  closeLabel = 'Schließen',
  footer,
  onClose,
  children,
}) => {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  if (!portalRef.current && typeof document !== 'undefined') {
    portalRef.current = document.createElement('div');
    portalRef.current.dataset.rootedSheetPortal = 'true';
  }

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    const previousInert = new Map<HTMLElement, boolean>();

    document.body.appendChild(portal);
    Array.from(document.body.children).forEach((element) => {
      if (element instanceof HTMLElement && element !== portal) {
        previousInert.set(element, element.inert);
        element.inert = true;
      }
    });
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (focusable || dialog)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (event.defaultPrevented) return;
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;

      const elements = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((element) => element.offsetParent !== null);
      if (elements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousInert.forEach((wasInert, element) => {
        element.inert = wasInert;
      });
      document.body.style.overflow = previousOverflow;
      portal.remove();
      previouslyFocused?.focus();
    };
  }, []);

  const content = cloneElement(children, {
    className: `${children.props.className || ''} rooted-sheet-content`,
    role: 'presentation',
    'aria-modal': undefined,
    'aria-label': undefined,
    'aria-labelledby': undefined,
  });

  if (!portalRef.current) {
    return (
      <div role="dialog" aria-modal="true" aria-label={ariaLabel} aria-labelledby={labelledBy}>
        {title && <h2>{title}</h2>}
        {content}
        {footer}
      </div>
    );
  }

  return createPortal(
    <div
      className="rooted-sheet-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="rooted-sheet-frame"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        {title && (
          <header className="rooted-sheet-header">
            <h2>{title}</h2>
            {showClose && <button type="button" onClick={onClose} aria-label={closeLabel}><X size={20} /></button>}
          </header>
        )}
        {content}
        {footer && <footer className="rooted-sheet-footer">{footer}</footer>}
      </div>
    </div>,
    portalRef.current
  );
};
