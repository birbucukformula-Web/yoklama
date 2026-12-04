"use client";

import Link from "next/link";
import { Shield, Users } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  getDepartmentName,
  getRoleLabel,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";

const CAPTAIN_MEMBERS = MOCK_CAPTAIN_MEMBERS.filter((member) =>
  isCaptainRole(member.role)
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
              <p className="font-semibold">
                Tek Hesaplı 4 Rol &amp; Organizasyon Hiyerarşisi
              </p>
              <p>
                Yoklama&apos;da <strong>Takım → Departman → Birim → Üye</strong>{" "}
                yapısı ve dört rol bulunur. Ayrı kaptan hesabı açılmaz; tüm
                kaptan rolleri normal ekip üyesi özelliklerine erişmeye devam
                eder.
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
              Canlı atölye, QR yoklama, kişisel özet, avatar, mağaza, envanter
              ve kişisel ayarlara erişir. Yönetim paneline erişemez.
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5">
            <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
              Birim Kaptanı (unit_captain)
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Sorumlu olduğu birimin haftalık gün bazlı katılım göstergelerini
              görür; bireysel süreler, giriş-çıkış saatleri, aylık PDF arşivi ve
              eş/üst kaptan kayıtları bu rolde kapalıdır.
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5">
            <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
              Departman Kaptanı (department_captain)
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Departmanındaki tüm birimleri ve birimsiz üyeleri, haftalık ve
              aylık gün bazlı raporları ve departman PDF arşivini görüntüler;
              bireysel oturum süreleri standart raporlarda gösterilmez.
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-border bg-background p-3.5">
            <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
              Takım Kaptanı (team_captain)
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Tüm departman ve birimlere, takım geneli gün bazlı rapor ve PDF
              arşivine, gerektiğinde ayrı detaylı oturum kayıtlarına, genel QR
              yönetimine, işlem loglarına ve organizasyon yönetimine erişir.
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
                      {getDepartmentName(captain.departmentId)} ·{" "}
                      {captain.email}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                  {getRoleLabel(captain.role)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Güvenlik Notu: Herkese açık kayıt kapalıdır, kullanıcılar kendilerini
          terfi ettiremez ve alt düzey kaptanlar üst düzey rolleri düzenleyemez.
          Gerçek kimlik doğrulama, yetkilendirme ve RLS Faz 05 aşamasında
          sunucu tarafında uygulanacaktır.
        </p>
      </CardContent>
    </Card>
  );
}
