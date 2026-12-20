import { useEffect, useRef, type ReactNode } from "react";

/**
 * A full-screen pop-up over the page, left by its button, Escape or Android's
 * Back. The dialog's own `close` event is what tells the caller, because the
 * last two close it without asking.
 */
export function Sheet({
  title, close, onClose, children,
}: {
  title: string;
  /** What the button that leaves says. */
  close: string;
  onClose(): void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // No close() on cleanup: removing the element already closes it, and the
  // queued `close` event from StrictMode's first pass would shut it as it opens.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Otherwise the ring lands on the first button and reads as a second choice.
    dialog.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  }, []);

  return (
    <dialog className="sheet" ref={ref} aria-label={title} onClose={onClose}>
      <div className="sheet-body">
        <h2>{title}</h2>
        {children}
        <button type="button" className="sheet-close" onClick={onClose}>
          {close}
        </button>
      </div>
    </dialog>
  );
}
