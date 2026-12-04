"use client";

import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { MemberRoleLabel } from "@/src/features/captain/members/components/member-role-label";
import { MemberStatusLabel } from "@/src/features/captain/members/components/member-status-label";
import type {
  CaptainMemberRecord,
  MemberRole,
} from "@/src/features/captain/members/types/member";
import {
  getDepartmentName,
  getUnitName,
} from "@/src/features/organization/data/mock-organization";
import type { AccessViewer } from "@/src/features/organization/types/organization";
import { canModifyMemberOrganization } from "@/src/features/organization/utils/access-scope";

const ASSIGNABLE_ROLES: readonly { value: MemberRole; label: string }[] = [
  { value: "member", label: "Üye" },
  { value: "unit_captain", label: "Birim Kaptanı" },
  { value: "department_captain", label: "Departman Kaptanı" },
];

interface MemberTableProps {
  members: CaptainMemberRecord[];
  viewer: AccessViewer;
  canManageOrg: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onChangeRole: (memberId: string, nextRole: MemberRole) => void;
  onToggleStatus: (memberId: string) => void;
}

function UnitBadges({ unitIds }: { unitIds: readonly string[] }) {
  if (unitIds.length === 0) {
    return (
      <span className="inline-flex items-center rounded-md border border-dashed border-border bg-muted/40 px-2 py-0.5 text-[11px] text-muted-foreground">
        Birimsiz
      </span>
    );
  }

  return (
    <div className="flex flex-wrap gap-1">
      {unitIds.map((unitId) => (
        <span
          key={unitId}
          className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground"
        >
          {getUnitName(unitId)}
        </span>
      ))}
    </div>
  );
}

export function MemberTable({
  members,
  viewer,
  canManageOrg,
  hasActiveFilters,
  onResetFilters,
  onChangeRole,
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
              Arama metnini veya departman/birim/rol filtrelerini değiştirerek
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
        {/* Desktop & tablet table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Üye</th>
                <th className="px-4 py-3 font-medium">Departman / Birimler</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                {canManageOrg && (
                  <th className="px-5 py-3 text-right font-medium">İşlemler</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.map((member) => {
                const canModifyTarget =
                  canManageOrg &&
                  canModifyMemberOrganization(viewer, {
                    memberId: member.id,
                    departmentId: member.departmentId,
                    unitIds: member.unitIds,
                    role: member.role,
                    managedUnitId: member.managedUnitId,
                    managedDepartmentId: member.managedDepartmentId,
                  });

                return (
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
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-foreground">
                          {getDepartmentName(member.departmentId)}
                        </p>
                        <UnitBadges unitIds={member.unitIds} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <MemberRoleLabel role={member.role} />
                    </td>
                    <td className="px-4 py-3">
                      <MemberStatusLabel status={member.accountStatus} />
                    </td>
                    {canManageOrg && (
                      <td className="px-5 py-3 text-right">
                        {canModifyTarget ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <select
                              aria-label={`${member.fullName} rolünü değiştir`}
                              value={member.role}
                              onChange={(event) =>
                                onChangeRole(
                                  member.id,
                                  event.target.value as MemberRole
                                )
                              }
                              className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              {ASSIGNABLE_ROLES.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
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
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            Korumalı
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents horizontal overflow at 375px */}
        <div className="divide-y divide-border md:hidden">
          {members.map((member) => {
            const canModifyTarget =
              canManageOrg &&
              canModifyMemberOrganization(viewer, {
                memberId: member.id,
                departmentId: member.departmentId,
                unitIds: member.unitIds,
                role: member.role,
                managedUnitId: member.managedUnitId,
                managedDepartmentId: member.managedDepartmentId,
              });

            return (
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

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    {getDepartmentName(member.departmentId)}
                  </p>
                  <UnitBadges unitIds={member.unitIds} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <MemberRoleLabel role={member.role} />

                  {canModifyTarget && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        aria-label={`${member.fullName} rolünü değiştir`}
                        value={member.role}
                        onChange={(event) =>
                          onChangeRole(
                            member.id,
                            event.target.value as MemberRole
                          )
                        }
                        className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground"
                      >
                        {ASSIGNABLE_ROLES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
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
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
