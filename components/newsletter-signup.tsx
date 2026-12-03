"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { NewsletterForm } from "@/components/newsletter-form";

/**
 * A button that opens the newsletter signup in a popup. Style the button with
 * `className`. The dialog only exists while open, so every open starts with an
 * empty form, and it's portaled to <body> so the trigger can sit anywhere
 * (inside a <p>, an italic footer line) without the dialog inheriting from it.
 *
 * With `href`, the trigger is a real link to fall back on before the page's
 * JavaScript loads (or for a cmd/ctrl-click into a new tab).
 */
export function NewsletterSignup({
  children,
  className = "",
  href,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
}) {
  const pathname = usePathname();
  // the path the popup was opened on: it belongs to that page, so Back or a
  // link elsewhere closes it (the footer copy outlives page changes)
  const [openOn, setOpenOn] = useState<string | null>(null);
  if (openOn !== null && openOn !== pathname) setOpenOn(null);
  const open = openOn !== null;

  const triggerRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  const close = () => dialogRef.current?.close();
  const onBackdrop = (e: MouseEvent) => e.target === e.currentTarget;

  const openPopup = (e: MouseEvent) => {
    // let cmd/ctrl/shift-clicks on the link open it in a new tab or window
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpenOn(pathname);
  };

  return (
    <>
      {href ? (
        <a
          ref={triggerRef}
          href={href}
          aria-haspopup="dialog"
          onClick={openPopup}
          className={className}
        >
          {children}
        </a>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          onClick={openPopup}
          className={`cursor-pointer ${className}`}
        >
          {children}
        </button>
      )}

      {open &&
        createPortal(
          <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            // a click counts as "on the backdrop" only if the press started
            // there too, so dragging a text selection out of a field and
            // letting go doesn't throw away what was typed
            onMouseDown={(e) => (pressedBackdrop.current = onBackdrop(e))}
            onClick={(e) => {
              if (pressedBackdrop.current && onBackdrop(e)) close();
            }}
            onClose={() => {
              setOpenOn(null);
              // Safari doesn't focus a button on click, so the dialog has
              // nowhere to send focus back to on its own
              triggerRef.current?.focus();
            }}
            className="m-auto w-[calc(100%-24px)] max-w-[540px] overflow-visible bg-transparent text-ink backdrop:bg-ink/50"
          >
            <div className="tape relative flex max-h-[calc(100dvh-48px)] animate-[menu-in_160ms_ease-out] flex-col border border-ink/18 bg-card shadow-[5px_6px_0_rgba(56,52,42,0.25)] sm:-rotate-[0.4deg]">
              {/* the heading and the close button stay put while the form
                  scrolls under them on short screens */}
              <div className="relative z-10 flex shrink-0 items-start justify-between gap-2 pt-3 pr-2 pb-2 pl-7 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-3 after:bg-linear-to-b after:from-card after:to-transparent max-sm:pl-5">
                <h2
                  id={titleId}
                  className="pt-3.5 text-[clamp(22px,3vw,26px)] leading-tight font-bold text-balance"
                >
                  Get <span className="hl">center news</span> in your inbox.
                </h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:text-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.25}
                    strokeLinecap="round"
                  >
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              {/* scroll here, not on the card, so the tape strip isn't clipped */}
              <div className="overflow-y-auto overscroll-contain px-7 pb-7 max-sm:px-5 max-sm:pb-6">
                <p className="text-[15px] leading-relaxed text-pretty text-ink-soft">
                  Registration dates, new programs, and upcoming events,
                  straight from us.
                </p>
                <div className="mt-5">
                  <NewsletterForm onDone={close} />
                </div>
              </div>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
