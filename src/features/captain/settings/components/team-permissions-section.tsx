"use client";

import Link from "next/link";
import { Shield, Users } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";

const CAPTAIN_MEMBERS = MOCK_CAPTAIN_MEMBERS.filter(
  (member) => member.role === "captain"
).sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));

export function TeamPermissionsSection() {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Users className="size-4 text-primary" aria-hidden="true" />
            <span>Ekip Yetkileri</span>
          </CardTitle>

          <Link
            href="/captain/members"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-fit gap-1.5 text-xs"
            )}
          >
            <Users className="size-3.5" aria-hidden="true" />
            <span>Üye Yönetimine Git</span>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-xl border border-primary/25 bg-accent px-4 py-3 text-xs text-accent-foreground">
          <div className="flex items-start gap-2.5">
            <Shield
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold">Tek Hesaplı Rol Modeli</p>
              <p>
                Yoklama&apos;da yalnızca <strong>Üye (member)</strong> ve{" "}
                <strong>Kaptan (captain)</strong> rolleri bulunur. Ayrı kaptan
                hesabı açılmaz; kaptanlar aynı zamanda normal ekip üyesi olarak
                canlı atölye, QR yoklama, avatar, coin, mağaza ve envanter
                özelliklerine erişmeye devam eder.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5">
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              Üye (member)
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Canlı atölye görünümü, QR ile giriş/çıkış, avatar özelleştirme,
              kozmetik mağaza, envanter ve kişisel ayarlara erişir. Detaylı ekip
              yoklama kayıtlarına erişemez.
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5">
            <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
              Kaptan (captain)
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Tüm üye özelliklerine ek olarak Kaptan Paneli, Üye Yönetimi,
              Yoklama Kayıtları, Haftalık QR, Aylık Raporlar &amp; Arşiv, İşlem
              Logları ve Kaptan Ayarlarına erişir.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-foreground">
              Yetkili Kaptanlar ({CAPTAIN_MEMBERS.length})
            </h2>
            <span className="text-[11px] text-muted-foreground">
              Salt okunur örnek liste
            </span>
          </div>

          <div className="divide-y divide-border rounded-xl border border-border bg-background">
            {CAPTAIN_MEMBERS.map((captain) => (
              <div
                key={captain.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="size-9 shrink-0 overflow-hidden rounded-full border border-border bg-card">
                    <AvatarPreview
                      config={captain.avatar}
                      frameless
                      className="size-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {captain.fullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {captain.email}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                  Kaptan
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Güvenlik Notu: Herkese açık kayıt kapalıdır ve kullanıcılar kendilerine
          kaptan yetkisi veremez. Bu ekran yalnızca rol yapısını gösteren bir
          frontend önizlemesidir; gerçek kimlik doğrulama ve yetkilendirme
          Faz 05 aşamasında sunucu tarafında uygulanacaktır.
        </p>
      </CardContent>
    </Card>
  );
}
