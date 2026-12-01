"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { cn } from "cn";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  captainNavigation,
  isNavItemActive,
  memberNavigation,
  memberReturnNavItem,
} from "@/src/config/navigation";
import { MOCK_CURRENT_MEMBER } from "@/src/features/workshop/data/mock-workshop";

export type AppShellVariant = "member" | "captain";

interface MockProfile {
  name: string;
  initials: string;
  roleLabel: string;
}

// Shared mock user profile data until authentication is implemented.
const MOCK_PROFILES: Record<AppShellVariant, MockProfile> = {
  member: {
    name: MOCK_CURRENT_MEMBER.displayName,
    initials: MOCK_CURRENT_MEMBER.initials,
    roleLabel: MOCK_CURRENT_MEMBER.roleLabel,
  },
  captain: {
    name: MOCK_CURRENT_MEMBER.displayName,
    initials: MOCK_CURRENT_MEMBER.initials,
    roleLabel: "Kaptan",
  },
};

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
  const navItems =
    variant === "captain" ? captainNavigation : memberNavigation;
  const profile = MOCK_PROFILES[variant];
  const homeHref = variant === "captain" ? "/captain" : "/dashboard";
  const ReturnIcon = memberReturnNavItem.icon;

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

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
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

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg px-2 py-2",
            collapsed && "justify-center px-0"
          )}
        >
          <Avatar>
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {profile.initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {profile.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile.roleLabel}
              </p>
            </div>
          )}
        </div>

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
      </div>
    </aside>
  );
}
