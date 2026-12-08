"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Info,
  Layers,
  Lock,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { MemberStatusLabel } from "@/src/features/captain/members/components/member-status-label";
import type {
  CaptainMemberRecord,
  MemberStatusFilter,
} from "@/src/features/captain/members/types/member";
import {
  AddDepartmentMemberDialog,
  EditDepartmentMemberUnitsDialog,
  ToggleDepartmentMemberStatusDialog,
} from "@/src/features/department/components/department-member-dialogs";
import { getUnitName } from "@/src/features/organization/data/mock-organization";
import type { OrganizationUnit } from "@/src/features/organization/types/organization";
import type {
  CreateRosterMemberInput,
  RosterMutationOutcome,
  UpdateMemberStatusInput,
  UpdateMemberUnitsInput,
} from "@/src/features/organization/types/shared-foundation";

const STATUS_FILTER_OPTIONS: readonly {
  readonly value: MemberStatusFilter;
  readonly label: string;
}[] = [
  { value: "all", label: "Tümü" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Pasif" },
];

interface DepartmentMembersSectionProps {
  departmentId: string;
  departmentName: string;
  departmentUnits: readonly OrganizationUnit[];
  members: readonly CaptainMemberRecord[];
  onAddMember: (
    input: CreateRosterMemberInput
  ) => RosterMutationOutcome<CaptainMemberRecord>;
  onUpdateUnits: (
    targetMemberId: string,
    input: UpdateMemberUnitsInput
  ) => RosterMutationOutcome;
  onUpdateStatus: (
    targetMemberId: string,
    input: UpdateMemberStatusInput
  ) => RosterMutationOutcome;
}

function DepartmentUnitBadges({ unitIds }: { unitIds: readonly string[] }) {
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

export function DepartmentMembersSection({
  departmentId,
  departmentName,
  departmentUnits,
  members,
  onAddMember,
  onUpdateUnits,
  onUpdateStatus,
}: DepartmentMembersSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [unitFilter, setUnitFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingUnitsMember, setEditingUnitsMember] =
    useState<CaptainMemberRecord | null>(null);
  const [togglingStatusMember, setTogglingStatusMember] =
    useState<CaptainMemberRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    unitFilter !== "all" ||
    statusFilter !== "all";

  // Always preserve alphabetical ordering (tr-TR)
  const filteredMembers = useMemo(() => {
    return members
      .filter((member) => {
        if (unitFilter === "unassigned") {
          if (member.unitIds.length > 0) return false;
        } else if (
          unitFilter !== "all" &&
          !member.unitIds.includes(unitFilter)
        ) {
          return false;
        }

        if (statusFilter !== "all" && member.accountStatus !== statusFilter) {
          return false;
        }

        if (normalizedQuery.length > 0) {
          return member.fullName
            .toLocaleLowerCase("tr-TR")
            .includes(normalizedQuery);
        }

        return true;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));
  }, [members, normalizedQuery, statusFilter, unitFilter]);

  function handleResetFilters() {
    setSearchQuery("");
    setUnitFilter("all");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-4">
      {/* Toolbar: Search + Unit Filter + Status Filter + Add Member */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Üye adı ara..."
              aria-label="Departman üyelerinde ara"
              className="h-9 bg-card pr-8 pl-9"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Aramayı temizle"
                className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-48">
            <label htmlFor="dept-member-unit-filter" className="sr-only">
              Birime göre filtrele
            </label>
            <select
              id="dept-member-unit-filter"
              value={unitFilter}
              onChange={(event) => setUnitFilter(event.target.value)}
              className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <option value="all">Tüm Birimler</option>
              {departmentUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
              <option value="unassigned">Birimsiz Üyeler</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div
            role="group"
            aria-label="Hesap durumu filtresi"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-card p-1"
          >
            {STATUS_FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(option.value)}
                  className={cn(
                    "h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          type="button"
          onClick={() => {
            setShowAddDialog(true);
            setFeedback(null);
          }}
          className="h-9 w-full shrink-0 gap-1.5 px-4 text-xs font-medium sm:w-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Yeni Üye Ekle</span>
        </Button>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{feedback}</span>
        </div>
      )}

      {filteredMembers.length === 0 ? (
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
                Arama veya birim/durum filtrelerini değiştirerek tekrar dene.
              </p>
            </div>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Filtreleri Temizle
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="p-0">
            {/* Desktop & tablet table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-5 py-3 font-medium">Üye</th>
                    <th className="px-4 py-3 font-medium">Birimler</th>
                    <th className="px-4 py-3 font-medium">Durum</th>
                    <th className="px-5 py-3 text-right font-medium">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredMembers.map((member) => {
                    const isSecurityLocked =
                      member.accountStatus === "inactive" &&
                      member.deactivationSource === "team_captain_security";

                    return (
                      <tr key={member.id} className="text-foreground">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="size-8 shrink-0">
                              <AvatarPreview config={member.avatar} frameless />
                            </div>
                            <span className="truncate text-sm font-medium text-foreground">
                              {member.fullName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <DepartmentUnitBadges unitIds={member.unitIds} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <MemberStatusLabel status={member.accountStatus} />
                            {isSecurityLocked && (
                              <span
                                title="Takım Kaptanı güvenlik pasifleştirmesi"
                                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                              >
                                <Lock className="size-2.5" aria-hidden="true" />
                                <span>Güvenlik Kilidi</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingUnitsMember(member);
                                setFeedback(null);
                              }}
                              className="h-8 gap-1.5 text-xs"
                            >
                              <Layers className="size-3.5" aria-hidden="true" />
                              <span>Birimler</span>
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isSecurityLocked}
                              title={
                                isSecurityLocked
                                  ? "Takım Kaptanı güvenlik pasifleştirmesi departman kaptanı tarafından kaldırılamaz"
                                  : undefined
                              }
                              onClick={() => {
                                setTogglingStatusMember(member);
                                setFeedback(null);
                              }}
                              className="h-8 text-xs"
                            >
                              {member.accountStatus === "active"
                                ? "Pasifleştir"
                                : "Aktifleştir"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards — zero horizontal overflow at 320px/375px */}
            <div className="divide-y divide-border md:hidden">
              {filteredMembers.map((member) => {
                const isSecurityLocked =
                  member.accountStatus === "inactive" &&
                  member.deactivationSource === "team_captain_security";

                return (
                  <div key={member.id} className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="size-9 shrink-0">
                          <AvatarPreview config={member.avatar} frameless />
                        </div>
                        <p className="truncate text-sm font-medium text-foreground">
                          {member.fullName}
                        </p>
                      </div>
                      <MemberStatusLabel status={member.accountStatus} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <DepartmentUnitBadges unitIds={member.unitIds} />
                      {isSecurityLocked && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          <Lock className="size-2.5" aria-hidden="true" />
                          <span>Güvenlik Kilidi</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingUnitsMember(member);
                          setFeedback(null);
                        }}
                        className="h-8 w-full gap-1.5 text-xs"
                      >
                        <Layers className="size-3.5" aria-hidden="true" />
                        <span>Birimler</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSecurityLocked}
                        onClick={() => {
                          setTogglingStatusMember(member);
                          setFeedback(null);
                        }}
                        className="h-8 w-full text-xs"
                      >
                        {member.accountStatus === "active"
                          ? "Pasifleştir"
                          : "Aktifleştir"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        {departmentName} Departmanı — {filteredMembers.length} / {members.length}{" "}
        yönetilebilir standart üye alfabetik sırayla listeleniyor. Kaptan
        hesapları ve diğer departmanlar bu listede yer almaz.
      </p>

      <AddDepartmentMemberDialog
        open={showAddDialog}
        departmentId={departmentId}
        departmentName={departmentName}
        departmentUnits={departmentUnits}
        onClose={() => setShowAddDialog(false)}
        onSubmit={onAddMember}
        onSuccess={(created) =>
          setFeedback(
            `"${created.fullName}" ${departmentName} departmanına standart üye olarak eklendi ve ortak demo listesine işlendi.`
          )
        }
      />

      <EditDepartmentMemberUnitsDialog
        key={editingUnitsMember?.id ?? "none"}
        member={editingUnitsMember}
        departmentUnits={departmentUnits}
        onClose={() => setEditingUnitsMember(null)}
        onSubmit={onUpdateUnits}
        onSuccess={(memberName) =>
          setFeedback(
            `${memberName} için birim üyelikleri güncellendi ve işlem kaydına işlendi (geçici demo önizlemesi).`
          )
        }
      />

      <ToggleDepartmentMemberStatusDialog
        key={
          togglingStatusMember
            ? `${togglingStatusMember.id}-${togglingStatusMember.accountStatus}`
            : "none"
        }
        member={togglingStatusMember}
        onClose={() => setTogglingStatusMember(null)}
        onSubmit={onUpdateStatus}
        onSuccess={(memberName, nextStatus) =>
          setFeedback(
            `${memberName} hesap durumu "${nextStatus === "active" ? "Aktif" : "Pasif"}" olarak güncellendi ve işlem kaydına işlendi (geçici demo önizlemesi).`
          )
        }
      />
    </div>
  );
}
