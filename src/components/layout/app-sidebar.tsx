"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import {
  captainNavigation,
  captainPanelNavItem,
  departmentWorkspaceNavItem,
  isNavItemActive,
  memberNavigation,
  memberReturnNavItem,
} from "@/src/config/navigation";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { isTeamCaptainRole } from "@/src/features/organization/data/mock-organization";
import {
  canAccessCaptainRoute,
  canAccessDepartmentRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

export type AppShellVariant = "member" | "captain";

interface AppSidebarProps {
  variant: AppShellVariant;
  collapsed?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
  className?: string;
}

export function AppSidebar({
  variant,
  collapsed = false,
  onNavigate,
  onClose,
  className,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { activeAccount, savedAvatar } = useMemberAvatar();
  const effectiveCaptainViewer = resolveEffectiveCaptainViewer(activeAccount);
  const canAccessDepartment = canAccessDepartmentRoute(effectiveCaptainViewer);
  const memberNavItems = canAccessDepartment
    ? [
        ...memberNavigation.slice(0, -1),
        departmentWorkspaceNavItem,
        memberNavigation[memberNavigation.length - 1],
      ]
    : memberNavigation;
  const navItems =
    variant === "captain"
      ? captainNavigation.filter((item) =>
          canAccessCaptainRoute(effectiveCaptainViewer, item.href)
        )
      : memberNavItems;
  const homeHref = variant === "captain" ? "/captain" : "/dashboard";
  const ReturnIcon = memberReturnNavItem.icon;
  const CaptainIcon = captainPanelNavItem.icon;
  const showCaptainEntry =
    variant === "member" &&
    Boolean(
      effectiveCaptainViewer && isTeamCaptainRole(effectiveCaptainViewer.role)
    );
  const displayName = activeAccount?.fullName ?? "Oturum Açılmadı";
  const displayRoleLabel = activeAccount?.roleLabel ?? "Misafir";

  return (
    <aside
      aria-label={
        variant === "captain" ? "Kaptan navigasyonu" : "Üye navigasyonu"
      }
      className={cn(
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-150",
        collapsed ? "w-16" : "w-60",
        className
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border",
          collapsed ? "justify-center px-2" : "justify-between gap-2 px-5"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={homeHref}
            onClick={onNavigate}
            className="text-lg font-bold tracking-tight text-sidebar-foreground"
          >
            {collapsed ? "Y" : "YOKLAMA"}
          </Link>
          {!collapsed && variant === "captain" && (
            <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
              Kaptan
            </span>
          )}
        </div>
        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Menüyü kapat"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const active = isNavItemActive(pathname, item, navItems);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.title : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.title}</span>}
            </Link>
          );
        })}

        {showCaptainEntry && (
          <div className="pt-3">
            <Separator className="mb-3" />
            <Link
              href={captainPanelNavItem.href}
              onClick={onNavigate}
              title={collapsed ? captainPanelNavItem.title : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-accent hover:text-primary",
                collapsed && "justify-center px-0"
              )}
            >
              <CaptainIcon className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="truncate">{captainPanelNavItem.title}</span>
              )}
            </Link>
          </div>
        )}

        {variant === "captain" && (
          <div className="pt-3">
            <Separator className="mb-3" />
            <Link
              href={memberReturnNavItem.href}
              onClick={onNavigate}
              title={collapsed ? memberReturnNavItem.title : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground",
                collapsed && "justify-center px-0"
              )}
            >
              <ReturnIcon className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="truncate">{memberReturnNavItem.title}</span>
              )}
            </Link>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div
          title={
            collapsed ? `${displayName} (${displayRoleLabel})` : undefined
          }
          className={cn(
            "flex items-center gap-3 rounded-lg px-2 py-2",
            collapsed && "justify-center px-0"
          )}
        >
          <div className="size-9 shrink-0 overflow-hidden rounded-full border border-border bg-accent/60 p-0.5">
            <AvatarPreview config={savedAvatar} frameless />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {displayRoleLabel}
              </p>
            </div>
          )}
        </div>

        {IS_DEMO_MODE ? (
          <Link
            href="/login"
            onClick={onNavigate}
            title="Demo hesap seçimine dön (/login)"
            aria-label="Çıkış Yap — Demo hesap seçimine dön"
            className={cn(
              buttonVariants({
                variant: "ghost",
                size: collapsed ? "icon" : "default",
              }),
              "mt-1 text-muted-foreground hover:text-foreground",
              collapsed ? "mx-auto flex" : "w-full justify-start gap-2.5 px-3"
            )}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Çıkış Yap</span>}
          </Link>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size={collapsed ? "icon" : "default"}
            disabled
            title="Çıkış işlemi kimlik doğrulama aşamasında aktif edilecektir"
            aria-label="Çıkış Yap (Henüz aktif değil)"
            className={cn(
              "mt-1 text-muted-foreground",
              collapsed ? "mx-auto flex" : "w-full justify-start gap-2.5 px-3"
            )}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Çıkış Yap</span>}
          </Button>
        )}
      </div>
    </aside>
  );
}
