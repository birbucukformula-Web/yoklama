"use client";

import { useState, type ReactNode } from "react";
import { AppNavbar } from "@/src/components/layout/app-navbar";
import {
  AppSidebar,
  type AppShellVariant,
} from "@/src/components/layout/app-sidebar";
import { MobileNavigation } from "@/src/components/layout/mobile-navigation";

interface AppShellProps {
  variant: AppShellVariant;
  children: ReactNode;
}

export function AppShell({ variant, children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0">
        <AppSidebar variant={variant} collapsed={sidebarCollapsed} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppNavbar
          variant={variant}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {children}
        </main>
      </div>

      <MobileNavigation
        variant={variant}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </div>
  );
}
