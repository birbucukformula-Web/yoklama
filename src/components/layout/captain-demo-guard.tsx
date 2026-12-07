"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, LogIn, ShieldAlert } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppShell } from "@/src/components/layout/app-shell";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { isCaptainRole } from "@/src/features/organization/data/mock-organization";
import { canAccessCaptainRoute } from "@/src/features/organization/utils/access-scope";

/**
 * Frontend-only demo route guard enforcing organizational role scope on
 * /captain/* routes during demo mode (including direct URL navigation).
 *
 * NOTE: This is NOT real authentication or authorization. Real server-side
 * RBAC, session enforcement, and database RLS will be implemented in Phase 05.
 */
export function CaptainDemoGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { activeAccount } = useMemberAvatar();

  if (IS_DEMO_MODE && !canAccessCaptainRoute(activeAccount, pathname)) {
    const isCaptain = isCaptainRole(activeAccount.role);
    const shellVariant = isCaptain ? "captain" : "member";
    const backHref = isCaptain ? "/captain" : "/dashboard";
    const backLabel = isCaptain ? "Kaptan Paneline Dön" : "Ana Sayfaya Dön";

    return (
      <AppShell variant={shellVariant}>
        <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center py-10">
          <Card className="w-full border border-border bg-card ring-0">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                <ShieldAlert className="size-6" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-lg font-semibold tracking-tight text-foreground">
                  {isCaptain
                    ? "Bu Ekran Yetki Kapsamınız Dışında (Demo Modu)"
                    : "Kaptan Paneline Erişim (Demo Modu)"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Aktif demo hesabı (
                  <strong className="font-medium text-foreground">
                    {activeAccount.fullName} — {activeAccount.roleLabel}
                  </strong>
                  , kapsam: {activeAccount.scopeSubtitle}){" "}
                  {isCaptain
                    ? "bu yönetim sayfasına erişim yetkisine sahip değildir."
                    : "normal ekip üyesidir. Yönetim ekranlarını incelemek için giriş ekranından yetkili bir kaptan demo hesabı seçebilirsin."}
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
                <Link
                  href={backHref}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
                  )}
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
                  )}
                >
                  <LogIn className="size-3.5" aria-hidden="true" />
                  <span>Demo Hesap Seç (/login)</span>
                </Link>
              </div>

              <p className="text-[11px] text-muted-foreground">
                Not: Bu kısıtlama yalnızca geçici frontend demo davranışıdır;
                gerçek kimlik doğrulama, yetkilendirme ve RLS Faz 05 aşamasında
                sunucu tarafında uygulanacaktır.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  return <AppShell variant="captain">{children}</AppShell>;
}
