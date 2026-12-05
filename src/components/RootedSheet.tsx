import React, { cloneElement, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface RootedSheetProps {
  ariaLabel?: string;
  labelledBy?: string;
  onClose: () => void;
  children: React.ReactElement<React.HTMLAttributes<HTMLDivElement>>;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const RootedSheet: React.FC<RootedSheetProps> = ({
  ariaLabel,
  labelledBy,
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

  if (!portalRef.current) return null;

  const content = cloneElement(children, {
    className: `${children.props.className || ''} rooted-sheet-content`,
    role: 'presentation',
    'aria-modal': undefined,
    'aria-label': undefined,
    'aria-labelledby': undefined,
  });

  return createPortal(
    <div className="rooted-sheet-backdrop">
      <div
        ref={dialogRef}
        className="rooted-sheet-frame"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {content}
      </div>
    </div>,
    portalRef.current
  );
};
