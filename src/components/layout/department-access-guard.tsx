"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, LogIn, Shield, ShieldAlert } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import {
  canAccessDepartmentRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

/**
 * Fail-closed frontend route guard for /department ("Departmanım").
 *
 * - Normal production builds (IS_DEMO_MODE === false) without Phase 05 auth:
 *   ALWAYS fails closed — renders zero department data or management controls.
 * - Demo mode (IS_DEMO_MODE === true): strictly restricted to active
 *   department_captain accounts with a valid managedDepartmentId.
 *   Ordinary members, team captains, inactive accounts, and invalid/missing
 *   viewers are denied.
 *
 * NOTE: Frontend route guards are UI flow controls only and do NOT provide
 * real production authorization. Server-side auth and PostgreSQL RLS arrive
 * in Phases 04–05.
 */
export function DepartmentAccessGuard({ children }: { children: ReactNode }) {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);

  if (!IS_DEMO_MODE || !viewer) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center py-10">
        <Card className="w-full border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
              <Lock className="size-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Departmanım Erişimi Kısıtlı
              </h1>
              <p className="text-sm text-muted-foreground">
                Bu çalışma alanı yalnızca kimliği doğrulanmış ve yetkili{" "}
                <strong className="font-medium text-foreground">
                  Departman Kaptanı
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
              Not: Gerçek sunucu tarafı kimlik doğrulama, yetkilendirme ve
              veritabanı RLS politikaları Faz 04–05 aşamalarında devreye
              alınacaktır.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!canAccessDepartmentRoute(viewer)) {
    const isTeamCaptain = viewer.role === "team_captain";

    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center py-10">
        <Card className="w-full border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
              <ShieldAlert className="size-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Bu Ekran Yalnızca Departman Kaptanına Açıktır (Demo Modu)
              </h1>
              <p className="text-sm text-muted-foreground">
                Aktif demo hesabı (
                <strong className="font-medium text-foreground">
                  {activeAccount?.fullName} — {activeAccount?.roleLabel}
                </strong>
                ){" "}
                {isTeamCaptain
                  ? "takım geneli yönetim için Kaptan Paneli (/captain) arayüzünü kullanır ve Departmanım sayfasına erişmez."
                  : "bu departman yönetim alanına erişim yetkisine sahip değildir."}
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
              {isTeamCaptain ? (
                <Link
                  href="/captain"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
                  )}
                >
                  <Shield className="size-3.5" aria-hidden="true" />
                  <span>Kaptan Paneline Git</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-9 w-full gap-1.5 px-4 text-xs font-medium sm:w-auto"
                  )}
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>Ana Sayfaya Dön</span>
                </Link>
              )}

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
    );
  }

  return <>{children}</>;
}
