"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import {
  AppSidebar,
  type AppShellVariant,
} from "@/src/components/layout/app-sidebar";
import {
  departmentWorkspaceNavItem,
  isNavItemActive,
  mobileCaptainNavigation,
  mobileMemberNavigation,
} from "@/src/config/navigation";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import {
  canAccessCaptainRoute,
  canAccessDepartmentRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

interface MobileNavigationProps {
  variant: AppShellVariant;
  open: boolean;
  onClose: () => void;
}

export function MobileNavigation({
  variant,
  open,
  onClose,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const { activeAccount } = useMemberAvatar();
  const effectiveCaptainViewer = resolveEffectiveCaptainViewer(activeAccount);
  const canAccessDepartment = canAccessDepartmentRoute(effectiveCaptainViewer);
  const memberBottomItems = canAccessDepartment
    ? [
        ...mobileMemberNavigation.slice(0, -1),
        departmentWorkspaceNavItem,
        mobileMemberNavigation[mobileMemberNavigation.length - 1],
      ]
    : mobileMemberNavigation;
  const bottomItems =
    variant === "captain"
      ? mobileCaptainNavigation.filter((item) =>
          canAccessCaptainRoute(effectiveCaptainViewer, item.href)
        )
      : memberBottomItems;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobil navigasyon menüsü"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={onClose}
            className="fixed inset-0 bg-foreground/40"
          />

          <div className="relative z-10 flex h-full w-64 max-w-[85vw] flex-col bg-sidebar shadow-lg">
            <AppSidebar
              variant={variant}
              onNavigate={onClose}
              onClose={onClose}
              className="w-full border-r-0"
            />
          </div>
        </div>
      )}

      <nav
        aria-label="Alt navigasyon"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div
          className={cn(
            "grid h-16",
            bottomItems.length === 2
              ? "grid-cols-2"
              : bottomItems.length === 3
                ? "grid-cols-3"
                : bottomItems.length === 5
                  ? "grid-cols-5"
                  : "grid-cols-4"
          )}
        >
          {bottomItems.map((item) => {
            const active = isNavItemActive(pathname, item, bottomItems);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-medium transition-colors min-[375px]:px-1 min-[375px]:text-[11px]",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{item.title}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
