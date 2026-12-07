"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Check, CheckCheck, SlidersHorizontal, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import type { AppShellVariant } from "@/src/components/layout/app-sidebar";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";

interface NotificationPanelProps {
  variant: AppShellVariant;
}

/**
 * Accessible notification bell trigger and popover panel backed by
 * per-account in-memory synthetic demo notifications.
 */
export function NotificationPanel({ variant }: NotificationPanelProps) {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useMemberAvatar();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  const triggerAriaLabel =
    unreadNotificationCount > 0
      ? `Bildirimler (${unreadNotificationCount} okunmamış)`
      : "Bildirimler";

  return (
    <div ref={containerRef} className="relative">
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="icon"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="yoklama-notification-panel"
        aria-label={triggerAriaLabel}
        title="Bildirimler"
        onClick={() => setOpen((previous) => !previous)}
        className="relative size-8 min-[375px]:size-9"
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadNotificationCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 flex size-2 rounded-full bg-primary ring-2 ring-card"
          />
        )}
      </Button>

      {open && (
        <div
          id="yoklama-notification-panel"
          role="dialog"
          aria-label="Bildirimler"
          className="fixed inset-x-3 top-16 z-50 mt-1 overflow-hidden rounded-xl border border-border bg-card shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-88"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Bildirimler
              </h2>
              {IS_DEMO_MODE && (
                <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Örnek
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {unreadNotificationCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsAsRead}
                  aria-label="Tümünü okundu işaretle"
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <CheckCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Tümünü oku</span>
                </button>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Bildirim panelini kapat"
                className="size-7"
              >
                <X className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Notification list or empty state */}
          <div className="max-h-80 overflow-y-auto p-2.5">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Bell className="size-4" aria-hidden="true" />
                </div>
                <p className="text-xs font-medium text-foreground">
                  Henüz bildirimin yok.
                </p>
                <p className="max-w-56 text-[11px] text-muted-foreground">
                  Bildirim tercihlerini Profil &amp; Ayarlar ekranından
                  güncelleyebilirsin.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "rounded-lg border p-3 transition-colors",
                      item.read
                        ? "border-border bg-background"
                        : "border-primary/25 bg-accent/45"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {!item.read && (
                          <span
                            aria-label="Okunmamış bildirim"
                            className="size-2 shrink-0 rounded-full bg-primary"
                          />
                        )}
                        <span className="truncate text-[10px] font-semibold text-muted-foreground">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {item.timeLabel}
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>

                    {!item.read && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => markNotificationAsRead(item.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <Check className="size-3 text-primary" aria-hidden="true" />
                          <span>Okundu işaretle</span>
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-border bg-background/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
            <span>
              {IS_DEMO_MODE
                ? "Geçici örnek bildirimlerdir."
                : "Bildirim merkezi hazır."}
            </span>
            {variant === "member" && (
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
              >
                <SlidersHorizontal className="size-3" aria-hidden="true" />
                <span>Tercihler</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
