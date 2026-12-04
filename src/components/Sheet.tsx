import { useEffect, useId, useRef, type ReactNode } from "react";

interface SheetProps {
  kicker: string;
  title: string;
  sub?: string;
  wide?: boolean;
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input, textarea, select, [tabindex]:not([tabindex="-1"])';

/**
 * A modal plate. Native <dialog> would be less code, but it is not implemented
 * in jsdom, and the page must be testable without a browser.
 */
export function Sheet({
  kicker,
  title,
  sub,
  wide,
  footer,
  onClose,
  children,
}: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const nodes = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter(
      (node) => node.offsetParent !== null || node === document.activeElement,
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`panel${wide ? " panel--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
      >
        <header className="panel__head">
          <div>
            <p className="panel__kicker">{kicker}</p>
            <h2 className="panel__title" id={titleId}>
              {title}
            </h2>
            {sub ? <p className="panel__sub">{sub}</p> : null}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="panel__close"
            onClick={onClose}
            aria-label="关闭"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" />
            </svg>
          </button>
        </header>
        <div className="panel__body">{children}</div>
        {footer ? <footer className="panel__foot">{footer}</footer> : null}
      </div>
    </div>
  );
}
