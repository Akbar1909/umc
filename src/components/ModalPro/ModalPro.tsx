"use client";
import { AnimatePresence, motion } from "framer-motion";
import React, {
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { twMerge } from "tailwind-merge";
import Show from "../Show";
import { XIcon } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
  showCloseIcon?: boolean;
  withPadding?: boolean;
  modalClassName?: string;
  description?: string;
  footerClassName?: string;
  headerIcon?: ReactNode;
}

const sizeClasses = {
  sm: "w-full max-w-md", // 448px
  md: "w-full max-w-lg", // 512px
  lg: "w-full max-w-2xl", // 672px
  xl: "w-full max-w-4xl", // 896px
  "2xl": "w-full max-w-5xl", // 1024px
  "3xl": "w-full max-w-6xl", // 1152px
  "4xl": "w-full max-w-7xl", // 1280px
  // Full-screen on mobile, near-full on desktop
  full: "w-[100dvw] h-[100dvh] sm:w-[95vw] sm:h-[95vh]",
};

const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

const ModalPro = ({
  open,
  onClose,
  title,
  children,
  size = "md",
  footer,
  closeOnBackdrop = true,
  showCloseIcon = true,
  withPadding = true,
  modalClassName,
  description,
  footerClassName,
  headerIcon,
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const maxHeightClass = useMemo(() => {
    if (size === "full") return "max-h-none";
    // keep some breathing room around modal for all screens
    return "max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)]";
  }, [size]);

  useEffect(() => {
    if (!mounted) return;
    if (!open) return;

    lastActiveRef.current = document.activeElement as HTMLElement | null;

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    // focus modal container
    requestAnimationFrame(() => {
      modalRef.current?.focus();
    });

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;

      // restore focus to previously focused element
      lastActiveRef.current?.focus?.();
    };
  }, [mounted, open]);

  useEffect(() => {
    if (!mounted) return;
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== "Tab") return;
      const root = modalRef.current;
      if (!root) return;

      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1);

      if (focusables.length === 0) {
        e.preventDefault();
        root.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !root.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (!active || active === last || !root.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mounted, open, onClose]);

  const handleBackdropPointerDown = (e: React.PointerEvent) => {
    if (
      closeOnBackdrop &&
      modalRef.current &&
      !modalRef.current.contains(e.target as Node)
    ) {
      onClose();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-9999"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* BACKDROP */}
          <motion.div
            className={twMerge(
              "absolute inset-0 bg-[#1717171A]",
              "flex items-center justify-center",
              // more padding on desktop, less on mobile; full-size ignores it
              size === "full" ? "p-0" : "p-3 sm:p-6"
            )}
            onPointerDown={handleBackdropPointerDown}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* MODAL */}
            <motion.div
              ref={modalRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              aria-describedby={description ? descriptionId : undefined}
              className={twMerge(
                "bg-white shadow-2xl flex flex-col overflow-hidden relative outline-none",
                size === "full"
                  ? "rounded-none sm:rounded-20"
                  : "rounded-2xl sm:rounded-20",
                sizeClasses[size],
                maxHeightClass,
                size === "full" ? "sm:max-h-[95vh]" : "",
                modalClassName
              )}
              initial={{ opacity: 0, scale: 0.98, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 12 }}
              transition={{ type: "tween", duration: 0.22 }}
            >
              {(title || description || showCloseIcon) && (
                <div className="shrink-0 border-b border-stroke-soft-200 pl-5 py-4 pr-16 relative">
                  <div className="flex gap-x-3.5">
                    <Show when={Boolean(headerIcon)}>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center border border-stroke-soft-200">
                        {headerIcon}
                      </div>
                    </Show>
                    <div className="flex flex-col gap-1">
                      {title && (
                        <h2 id={titleId} className="text-stroke-strong-950">
                          {title}
                        </h2>
                      )}

                      {description && (
                        <p
                          id={descriptionId}
                          className="text-text-sub-600 text-sm"
                        >
                          {description}
                        </p>
                      )}
                    </div>
                  </div>

                  {showCloseIcon && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100"
                      aria-label="Close"
                    >
                      <XIcon width={24} height={24} />
                    </button>
                  )}
                </div>
              )}

              {/* CONTENT */}
              <div
                className={twMerge(
                  "flex-1 overflow-y-auto p-0",
                  withPadding && "p-5",
                  !title && showCloseIcon && "pt-16"
                )}
              >
                {children}
              </div>

              {/* FOOTER (FIXED) */}
              {footer && (
                <div
                  className={twMerge(
                    "shrink-0 border-t border-stroke-soft-200 px-5 py-4 bg-static-white flex justify-end gap-3",
                    footerClassName
                  )}
                >
                  {footer}
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
};

export default ModalPro;
