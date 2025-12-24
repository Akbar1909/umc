"use client";
import { AnimatePresence, motion } from "framer-motion";
import React, { ReactNode, useEffect, useRef } from "react";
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
  sm: "max-w-md w-full", // 448px
  md: "max-w-lg w-full", // 512px
  lg: "max-w-2xl w-full", // 672px
  xl: "max-w-4xl w-full", // 896px
  "2xl": "max-w-5xl w-full", // 1024px
  "3xl": "max-w-6xl w-full", // 1152px
  "4xl": "max-w-7xl w-full", // 1280px
  full: "max-w-[95vw] w-full h-[95vh]",
};

const Modal = ({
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

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (
      closeOnBackdrop &&
      modalRef.current &&
      !modalRef.current.contains(e.target as Node)
    ) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-9999">
      <AnimatePresence>
        {/* BACKDROP */}
        <motion.div
          className="absolute inset-0 bg-[#1717171A] flex items-center justify-center p-4"
          onClick={handleBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* MODAL */}
          <motion.div
            ref={modalRef}
            className={twMerge(
              "bg-white rounded-20 shadow-2xl flex flex-col overflow-hidden relative",
              sizeClasses[size],
              size === "full" ? "max-h-[95vh]" : "max-h-[90vh]",
              modalClassName
            )}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "tween", duration: 0.25 }}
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
                      <h2 className="text-stroke-strong-950">{title}</h2>
                    )}

                    {description && (
                      <p variant="paragraph-xs" className="text-text-sub-600">
                        {description}
                      </p>
                    )}
                  </div>
                </div>

                {showCloseIcon && (
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100"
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
      </AnimatePresence>
    </div>
  );
};

export default Modal;
