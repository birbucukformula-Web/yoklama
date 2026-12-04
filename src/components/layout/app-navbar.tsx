"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Coins, Menu, PanelLeft } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/src/components/shared/theme-toggle";
import {
  captainNavigation,
  getPageTitle,
  memberNavigation,
} from "@/src/config/navigation";
import type { AppShellVariant } from "@/src/components/layout/app-sidebar";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { MOCK_CURRENT_MEMBER } from "@/src/features/workshop/data/mock-workshop";

// Shared mock profile values until authentication is implemented.
const MOCK_USER_NAME = MOCK_CURRENT_MEMBER.displayName;
const MOCK_USER_INITIALS = MOCK_CURRENT_MEMBER.initials;

interface AppNavbarProps {
  variant: AppShellVariant;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileMenu: () => void;
}

export function AppNavbar({
  variant,
  sidebarCollapsed,
  onToggleSidebar,
  onOpenMobileMenu,
}: AppNavbarProps) {
  const pathname = usePathname();
  const { coinBalance } = useMemberAvatar();
  const navItems =
    variant === "captain" ? captainNavigation : memberNavigation;
  const pageTitle = getPageTitle(
    pathname,
    navItems,
    variant === "captain" ? "Kaptan Paneli" : "Ana Sayfa"
  );
  const homeHref = variant === "captain" ? "/captain" : "/dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-1.5 border-b border-border bg-card px-2.5 min-[375px]:gap-2 min-[375px]:px-4 sm:gap-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-1.5 min-[375px]:gap-2 sm:gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Menüyü aç"
          className="size-8 shrink-0 min-[375px]:size-9 lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={
            sidebarCollapsed
              ? "Kenar çubuğunu genişlet"
              : "Kenar çubuğunu daralt"
          }
          className="hidden lg:inline-flex"
        >
          <PanelLeft className="size-4" aria-hidden="true" />
        </Button>

        <Link
          href={homeHref}
          className="shrink-0 text-[15px] font-bold tracking-tight text-foreground min-[375px]:text-base lg:hidden"
        >
          YOKLAMA
        </Link>

        <span
          aria-hidden="true"
          className="hidden h-4 w-px bg-border sm:inline-block lg:hidden"
        />

        <span className="hidden truncate text-sm font-semibold tracking-tight text-foreground sm:block lg:text-base">
          {pageTitle}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 min-[375px]:gap-1.5 sm:gap-2.5">
        {variant === "member" && (
          <div
            aria-label={`Kişisel coin bakiyesi: ${coinBalance} (örnek veri)`}
            title="Örnek coin bakiyesi"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2 text-xs font-semibold text-foreground min-[375px]:gap-1.5 min-[375px]:px-2.5 min-[375px]:text-sm"
          >
            <Coins className="size-3.5 text-primary min-[375px]:size-4" aria-hidden="true" />
            <span>{coinBalance}</span>
          </div>
        )}

        <ThemeToggle />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Bildirimler (Henüz aktif değil)"
          title="Bildirimler yakında eklenecektir"
          className="size-8 min-[375px]:size-9"
        >
          <Bell className="size-4" aria-hidden="true" />
        </Button>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-1.5 py-1 min-[375px]:px-2">
          <Avatar size="sm">
            <AvatarFallback className="bg-accent text-[11px] font-semibold text-accent-foreground">
              {MOCK_USER_INITIALS}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-28 truncate text-sm font-medium text-foreground md:inline">
            {MOCK_USER_NAME}
          </span>
        </div>
      </div>
    </header>
  );
}
