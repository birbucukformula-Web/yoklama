"use client";

import { UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MockMemberAccountInfo } from "@/src/features/settings/types/settings";

interface AccountInformationProps {
  account: MockMemberAccountInfo;
}

export function AccountInformation({ account }: AccountInformationProps) {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <UserRound className="size-4 text-primary" aria-hidden="true" />
          <span>Hesap Bilgileri</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="settings-fullname">Ad Soyad</Label>
            <Input
              id="settings-fullname"
              type="text"
              value={account.fullName}
              readOnly
              aria-readonly="true"
              className="h-9 bg-background text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-role">Rol</Label>
            <Input
              id="settings-role"
              type="text"
              value={account.roleLabel}
              readOnly
              aria-readonly="true"
              className="h-9 bg-background text-foreground"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="settings-email">E-posta</Label>
            <Input
              id="settings-email"
              type="email"
              value={account.email}
              readOnly
              aria-readonly="true"
              className="h-9 bg-background text-foreground"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Hesap kimlik bilgileri bu aşamada salt okunurdur. Düzenleme yetkileri
          kimlik doğrulama aşamasında belirlenecektir.
        </p>
      </CardContent>
    </Card>
  );
}
