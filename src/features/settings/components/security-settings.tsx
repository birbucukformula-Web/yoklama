"use client";

import { useState } from "react";
import { Info, KeyRound, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type SecurityPlaceholderNotice = "password" | "logout" | null;

const NOTICE_MESSAGES: Record<
  Exclude<SecurityPlaceholderNotice, null>,
  string
> = {
  password:
    "Şifre değiştirme işlemi henüz aktif değil. Bu özellik Phase 05 — Kimlik Doğrulama aşamasında güvenli şekilde bağlanacaktır.",
  logout:
    "Oturum kapatma işlemi henüz aktif değil. Gerçek oturum yönetimi Phase 05 — Kimlik Doğrulama aşamasında eklenecektir.",
};

export function SecuritySettings() {
  const [activeNotice, setActiveNotice] =
    useState<SecurityPlaceholderNotice>(null);

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Shield className="size-4 text-primary" aria-hidden="true" />
          <span>Güvenlik</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Şifremi Değiştir
            </p>
            <p className="text-xs text-muted-foreground">
              Hesap şifreni güncelleme işlemi kimlik doğrulama aşamasında
              eklenecektir.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setActiveNotice("password")}
            className="h-9 w-full shrink-0 gap-2 px-4 text-xs font-medium sm:w-auto"
          >
            <KeyRound className="size-3.5" aria-hidden="true" />
            <span>Şifremi Değiştir</span>
          </Button>
        </div>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">Çıkış Yap</p>
            <p className="text-xs text-muted-foreground">
              Mevcut cihazdaki oturumu sonlandırma işlemi kimlik doğrulama
              aşamasında aktif edilecektir.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setActiveNotice("logout")}
            className="h-9 w-full shrink-0 gap-2 border-primary/30 px-4 text-xs font-medium text-primary hover:bg-accent hover:text-accent-foreground sm:w-auto"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span>Çıkış Yap</span>
          </Button>
        </div>

        {activeNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-muted-foreground"
          >
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{NOTICE_MESSAGES[activeNotice]}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
