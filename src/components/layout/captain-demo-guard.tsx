"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Lock, LogIn, ShieldAlert } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppShell } from "@/src/components/layout/app-shell";
import { ThemeToggle } from "@/src/components/shared/theme-toggle";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import {
  canAccessCaptainRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

/**
 * Fail-closed frontend route guard for /captain/* routes.
 *
 * - Normal production builds (IS_DEMO_MODE === false) without real Phase 05 auth:
 *   ALWAYS fails closed — renders neither captain shell, captain navigation, nor
 *   captain children, and never falls back to a synthetic captain viewer.
 * - Demo mode (IS_DEMO_MODE === true): restricts all /captain/* routes strictly
 *   to active team_captain accounts. Ordinary members, department captains, and
 *   inactive/missing accounts are denied.
 *
 * NOTE: This is a frontend flow guard only and does NOT provide real production
 * authorization. Server-side session verification, middleware, and PostgreSQL RLS
 * remain mandatory in Phases 04–05.
 */
export function CaptainDemoGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);

  // Fail closed whenever demo mode is disabled or no authenticated viewer exists.
  if (!IS_DEMO_MODE || !viewer) {
    return (
      <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center bg-background px-4 py-12 text-foreground sm:px-6">
        <div className="absolute top-4 left-4">
          <span className="text-base font-bold tracking-tight text-foreground">
            YOKLAMA
          </span>
        </div>

        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <Card className="w-full max-w-md border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
              <Lock className="size-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Yönetim Paneli Erişimi Kısıtlı
              </h1>
              <p className="text-sm text-muted-foreground">
                Kaptan yönetim ekranları yalnızca kimliği doğrulanmış ve yetkili{" "}
                <strong className="font-medium text-foreground">
                  Takım Kaptanı
                </strong>{" "}
                hesaplarına açıktır. Devam etmek için ekip hesabınızla giriş
                yapın.
              </p>
            </div>

            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
              )}
            >
              <LogIn className="size-3.5" aria-hidden="true" />
              <span>Giriş Ekranına Dön</span>
            </Link>

            <p className="text-[11px] text-muted-foreground">
              Not: Gerçek sunucu tarafı kimlik doğrulama, oturum yönetimi ve
              veritabanı RLS politikaları Faz 04–05 aşamalarında devreye
              alınacaktır.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  // In demo mode, deny any viewer without explicit team_captain route authorization.
  if (!canAccessCaptainRoute(viewer, pathname)) {
    const isDepartmentCaptain = viewer.role === "department_captain";

    return (
      <AppShell variant="member">
        <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center py-10">
          <Card className="w-full border border-border bg-card ring-0">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                <ShieldAlert className="size-6" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-lg font-semibold tracking-tight text-foreground">
                  Bu Ekran Yalnızca Takım Kaptanına Açıktır (Demo Modu)
                </h1>
                <p className="text-sm text-muted-foreground">
                  Aktif demo hesabı (
                  <strong className="font-medium text-foreground">
                    {activeAccount?.fullName} — {activeAccount?.roleLabel}
                  </strong>
                  , kapsam: {activeAccount?.scopeSubtitle}){" "}
                  {isDepartmentCaptain
                    ? "normal üye arayüzünü ve Departmanım çalışma alanını kullanır; takım geneli yönetim paneline erişemez."
                    : "standart ekip üyesidir ve yönetim paneline erişim yetkisine sahip değildir."}
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
                <Link
                  href={isDepartmentCaptain ? "/department" : "/dashboard"}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
                  )}
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>
                    {isDepartmentCaptain ? "Departmanım'a Git" : "Ana Sayfaya Dön"}
                  </span>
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
                Not: Bu kısıtlama yalnızca geçici frontend akış kontrolüdür;
                gerçek yetkilendirme ve RLS Faz 04–05 aşamalarında sunucu
                tarafında uygulanacaktır.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  return <AppShell variant="captain">{children}</AppShell>;
}
