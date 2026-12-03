"use client";

import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { MemberRoleLabel } from "@/src/features/captain/members/components/member-role-label";
import { MemberStatusLabel } from "@/src/features/captain/members/components/member-status-label";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";

interface MemberTableProps {
  members: CaptainMemberRecord[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onToggleRole: (memberId: string) => void;
  onToggleStatus: (memberId: string) => void;
}

export function MemberTable({
  members,
  hasActiveFilters,
  onResetFilters,
  onToggleRole,
  onToggleStatus,
}: MemberTableProps) {
  if (members.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Users className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Eşleşen üye bulunamadı.
            </p>
            <p className="text-xs text-muted-foreground">
              Arama metnini veya rol ve hesap durumu filtrelerini değiştirerek
              tekrar dene.
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
            >
              Filtreleri Temizle
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardContent className="p-0">
        {/* Desktop & tablet table matching Screen #10 columns */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Üye</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-5 py-3 text-right font-medium">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.map((member) => (
                <tr key={member.id} className="text-foreground">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="size-8 shrink-0">
                        <AvatarPreview config={member.avatar} frameless />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {member.fullName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <MemberRoleLabel role={member.role} />
                  </td>
                  <td className="px-4 py-3">
                    <MemberStatusLabel status={member.accountStatus} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onToggleRole(member.id)}
                      >
                        {member.role === "captain" ? "Üye Yap" : "Kaptan Yap"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onToggleStatus(member.id)}
                      >
                        {member.accountStatus === "active"
                          ? "Pasifleştir"
                          : "Aktifleştir"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents horizontal overflow at 375px */}
        <div className="divide-y divide-border md:hidden">
          {members.map((member) => (
            <div key={member.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="size-9 shrink-0">
                    <AvatarPreview config={member.avatar} frameless />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {member.fullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                </div>

                <MemberStatusLabel status={member.accountStatus} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <MemberRoleLabel role={member.role} />

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleRole(member.id)}
                  >
                    {member.role === "captain" ? "Üye Yap" : "Kaptan Yap"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleStatus(member.id)}
                  >
                    {member.accountStatus === "active"
                      ? "Pasifleştir"
                      : "Aktifleştir"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
