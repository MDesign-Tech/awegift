"use client";

import React, { useEffect, useRef, useState } from "react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: string;
}

export default function DashboardSidebar({
  isOpen,
  onClose,
  title,
  children,
  width = "w-full md:w-[800px]",
}: SidebarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    let visibilityTimer: ReturnType<typeof setTimeout>;
    let animationTimer: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setIsVisible(true);
      animationTimer = setTimeout(() => setIsAnimating(true), 10);
    } else {
      setIsAnimating(false);
      visibilityTimer = setTimeout(() => setIsVisible(false), 350);
    }
    return () => {
      clearTimeout(animationTimer);
      clearTimeout(visibilityTimer);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusableElements = () => Array.from(
      dialog?.querySelectorAll<HTMLElement>(
        'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
      ) || [],
    ).filter(element => element.offsetParent !== null);
    focusableElements()[0]?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusableElements();
      if (!elements.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isOpen, isVisible]);

  if (!isVisible) return null;

  return (
    <>
      <div
        className={`
          fixed inset-0 z-40 transition-all  duration-300 ease-out
          ${isAnimating ? "bg-black/50" : "bg-black/0"}
        `}
        aria-hidden="true"
        onClick={onClose}
        style={{
          backdropFilter: isAnimating ? "blur(2px)" : "blur(0px)",
          WebkitBackdropFilter: isAnimating ? "blur(2px)" : "blur(0px)",
        }}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-labelledby="dashboard-sidebar-title"
        tabIndex={-1}
        className={`
          fixed z-50
          inset-0 sm:inset-y-0 sm:right-0 sm:left-auto
          ${width}
          bg-white shadow-2xl
          flex flex-col
          transform transition-all duration-350 ease-out
          ${
            isAnimating
              ? "translate-x-0 opacity-100"
              : "translate-x-full opacity-0"
          }
        `}
        style={{
          transitionProperty: "transform, opacity, box-shadow",
          transitionTimingFunction: "cubic-bezier(0.4, 0.0, 0.2, 1)",
        }}
      >
        <div
          className={`
            flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50 flex-shrink-0
            transition-all duration-400 ease-out
            ${
              isAnimating
                ? "translate-y-0 opacity-100"
                : "-translate-y-4 opacity-0"
            }
          `}
          style={{
            transitionDelay: isAnimating ? "100ms" : "0ms",
          }}
        >
          <h2 id="dashboard-sidebar-title" className="text-lg font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
            aria-label="Close"
          >
            <svg
              className="w-5 h-5 transition-transform duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div
          className={`
            flex-1 overflow-y-auto
            transition-all duration-400 ease-out
            ${
              isAnimating
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }
          `}
          style={{
            transitionDelay: isAnimating ? "200ms" : "0ms",
          }}
        >
          <div className="p-6">{children}</div>
        </div>
      </div>
    </>
  );
}
