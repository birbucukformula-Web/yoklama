"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  AppSidebar,
  type AppShellVariant,
} from "@/src/components/layout/app-sidebar";

interface MobileNavigationProps {
  variant: AppShellVariant;
  open: boolean;
  onClose: () => void;
}

/**
 * Responsive mobile/tablet sidebar drawer (REV.06.1 single navigation system).
 * - Triggered via the top navbar hamburger button below the `lg` breakpoint.
 * - Closes automatically on route change, close button, backdrop click, or Escape key.
 * - Locks background page scrolling while open and restores it cleanly on close or desktop resize.
 * - Uses a neutral dark semi-transparent backdrop in both Light and Dark modes.
 */
export function MobileNavigation({
  variant,
  open,
  onClose,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  // Close drawer automatically if route changes while open (e.g., browser back/forward)
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (open) {
        onClose();
      }
    }
  }, [open, onClose, pathname]);

  // Escape key & desktop-breakpoint auto-close + body scroll lock while open
  useEffect(() => {
    if (!open) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopMedia.addEventListener("change", handleBreakpointChange);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopMedia.removeEventListener("change", handleBreakpointChange);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobil navigasyon menüsü"
      className="fixed inset-0 z-50 flex lg:hidden"
    >
      <button
        type="button"
        aria-label="Menüyü kapat"
        data-mobile-sidebar-backdrop="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 dark:bg-black/65"
      />

      <div className="relative z-10 flex h-full max-h-dvh w-64 max-w-[85vw] flex-col bg-sidebar shadow-lg">
        <AppSidebar
          variant={variant}
          onNavigate={onClose}
          onClose={onClose}
          className="w-full border-r-0"
        />
      </div>
    </div>
  );
}
