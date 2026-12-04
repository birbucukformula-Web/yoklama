"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Info, Plus, Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEFAULT_AVATAR_CONFIG } from "@/src/features/avatar/data/starter-items";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { MemberFilters } from "@/src/features/captain/members/components/member-filters";
import { MemberSearch } from "@/src/features/captain/members/components/member-search";
import { MemberTable } from "@/src/features/captain/members/components/member-table";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import type {
  CaptainMemberRecord,
  MemberRole,
  MemberRoleFilter,
  MemberStatusFilter,
} from "@/src/features/captain/members/types/member";
import {
  MOCK_DEPARTMENTS,
  getRoleLabel,
  getUnitsByDepartment,
} from "@/src/features/organization/data/mock-organization";
import {
  canModifyMemberOrganization,
  canViewMemberInRoster,
  getAuthorizedDepartments,
  getAuthorizedScopeLabel,
  getAuthorizedUnits,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MemberManagementView() {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const [members, setMembers] =
    useState<CaptainMemberRecord[]>(MOCK_CAPTAIN_MEMBERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newDepartmentId, setNewDepartmentId] = useState("dept-yazilim");
  const [newUnitIds, setNewUnitIds] = useState<string[]>(["unit-web"]);
  const [newRole, setNewRole] = useState<MemberRole>("member");
  const [formError, setFormError] = useState<string | null>(null);
  const [previewFeedback, setPreviewFeedback] = useState<string | null>(null);

  const authorizedDepartments = useMemo(
    () => getAuthorizedDepartments(viewer),
    [viewer]
  );

  const effectiveDepartmentId =
    viewer.role === "team_captain"
      ? authorizedDepartments.some((d) => d.id === departmentFilter)
        ? departmentFilter
        : "all"
      : viewer.managedDepartmentId ?? viewer.departmentId;

  const authorizedUnits = useMemo(
    () => getAuthorizedUnits(viewer, effectiveDepartmentId),
    [effectiveDepartmentId, viewer]
  );

  const effectiveUnitId =
    viewer.role === "unit_captain"
      ? viewer.managedUnitId ?? "all"
      : unitFilter === "unassigned" ||
          authorizedUnits.some((u) => u.id === unitFilter)
        ? unitFilter
        : "all";

  const scopedMembers = useMemo(
    () =>
      members.filter((member) =>
        canViewMemberInRoster(viewer, {
          memberId: member.id,
          departmentId: member.departmentId,
          unitIds: member.unitIds,
          role: member.role,
          managedUnitId: member.managedUnitId,
          managedDepartmentId: member.managedDepartmentId,
        })
      ),
    [members, viewer]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    roleFilter !== "all" ||
    statusFilter !== "all" ||
    (viewer.role === "team_captain" && effectiveDepartmentId !== "all") ||
    (viewer.role !== "unit_captain" && effectiveUnitId !== "all");

  const filteredMembers = scopedMembers.filter((member) => {
    if (
      effectiveDepartmentId !== "all" &&
      member.departmentId !== effectiveDepartmentId
    ) {
      return false;
    }

    if (effectiveUnitId === "unassigned") {
      if (member.unitIds.length > 0) return false;
    } else if (
      effectiveUnitId !== "all" &&
      !member.unitIds.includes(effectiveUnitId)
    ) {
      return false;
    }

    const matchesSearch =
      normalizedQuery.length === 0 ||
      member.fullName.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      member.email.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || member.accountStatus === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  function handleResetFilters() {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setUnitFilter("all");
  }

  function handleChangeRole(memberId: string, nextRole: MemberRole) {
    if (!capabilities.canManageOrganization) return;

    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    const allowed = canModifyMemberOrganization(viewer, {
      memberId: target.id,
      departmentId: target.departmentId,
      unitIds: target.unitIds,
      role: target.role,
      managedUnitId: target.managedUnitId,
      managedDepartmentId: target.managedDepartmentId,
    });
    if (!allowed || nextRole === "team_captain") {
      return;
    }

    setMembers((previous) =>
      previous.map((member) =>
        member.id === memberId
          ? {
              ...member,
              role: nextRole,
              managedUnitId:
                nextRole === "unit_captain" ? (member.unitIds[0] ?? null) : null,
              managedDepartmentId:
                nextRole === "department_captain" ? member.departmentId : null,
            }
          : member
      )
    );

    setPreviewFeedback(
      `${target.fullName} için geçici rol önizlemesi "${getRoleLabel(nextRole)}" olarak güncellendi. Değişiklikler kalıcı değildir.`
    );
  }

  function handleToggleStatus(memberId: string) {
    if (!capabilities.canManageOrganization) return;

    const target = members.find((member) => member.id === memberId);
    if (!target) return;

    const allowed = canModifyMemberOrganization(viewer, {
      memberId: target.id,
      departmentId: target.departmentId,
      unitIds: target.unitIds,
      role: target.role,
      managedUnitId: target.managedUnitId,
      managedDepartmentId: target.managedDepartmentId,
    });
    if (!allowed) return;

    const nextStatus =
      target.accountStatus === "active" ? "inactive" : "active";

    setMembers((previous) =>
      previous.map((member) =>
        member.id === memberId
          ? { ...member, accountStatus: nextStatus }
          : member
      )
    );

    setPreviewFeedback(
      `${target.fullName} için geçici hesap durumu "${nextStatus === "active" ? "Aktif" : "Pasif"}" olarak güncellendi. Değişiklikler kalıcı değildir.`
    );
  }

  function handleToggleNewUnit(unitId: string) {
    setNewUnitIds((previous) =>
      previous.includes(unitId)
        ? previous.filter((id) => id !== unitId)
        : [...previous, unitId]
    );
  }

  function handleCreatePreviewMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!capabilities.canManageOrganization) return;
    setFormError(null);

    const trimmedName = newFullName.trim();
    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedName) {
      setFormError("Ad soyad alanı gereklidir.");
      return;
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError(
        "Geçerli bir örnek e-posta adresi girin (örn. ad.soyad@example.com)."
      );
      return;
    }

    const emailExists = members.some(
      (member) => member.email.toLowerCase() === trimmedEmail
    );
    if (emailExists) {
      setFormError("Bu e-posta adresi listede zaten mevcut.");
      return;
    }

    const createdMember: CaptainMemberRecord = {
      id: `member-preview-${members.length + 1}`,
      fullName: trimmedName,
      email: trimmedEmail,
      departmentId: newDepartmentId,
      unitIds: [...newUnitIds],
      role: newRole === "team_captain" ? "member" : newRole,
      managedUnitId:
        newRole === "unit_captain" ? (newUnitIds[0] ?? null) : null,
      managedDepartmentId:
        newRole === "department_captain" ? newDepartmentId : null,
      accountStatus: "active",
      avatar: DEFAULT_AVATAR_CONFIG,
    };

    setMembers((previous) => [createdMember, ...previous]);
    setNewFullName("");
    setNewEmail("");
    setNewDepartmentId("dept-yazilim");
    setNewUnitIds(["unit-web"]);
    setNewRole("member");
    setShowAddForm(false);
    setPreviewFeedback(
      `"${createdMember.fullName}" geçici üye listesine eklendi. Gerçek hesap veya davet e-postası oluşturulmadı.`
    );
  }

  const selectableUnitsForNewMember = getUnitsByDepartment(newDepartmentId);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Üye Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground">
            Yetkili kapsamınızdaki üyeleri, departman ve birim eşleştirmelerini
            görüntüleme.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 text-xs font-medium text-accent-foreground">
            <Shield className="size-3.5 text-primary" aria-hidden="true" />
            <span>{scopeLabel}</span>
          </span>

          {capabilities.canManageOrganization && (
            <Button
              type="button"
              onClick={() => {
                setShowAddForm((previous) => !previous);
                setFormError(null);
              }}
              className="h-9 gap-1.5 px-4 text-xs font-medium"
            >
              {showAddForm ? (
                <>
                  <X className="size-4" aria-hidden="true" />
                  <span>Kapat</span>
                </>
              ) : (
                <>
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Üye Ekle</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {capabilities.canManageOrganization && showAddForm && (
        <Card className="border border-border bg-card ring-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Yeni Üye Ekle (Takım Kaptanı Önizlemesi)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={handleCreatePreviewMember}
              noValidate
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="new-member-name">Ad Soyad</Label>
                  <Input
                    id="new-member-name"
                    type="text"
                    value={newFullName}
                    onChange={(event) => setNewFullName(event.target.value)}
                    placeholder="Örn. Ali V."
                    className="h-9 bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="new-member-email">E-posta</Label>
                  <Input
                    id="new-member-email"
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    placeholder="ali.v@example.com"
                    className="h-9 bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="new-member-dept">Departman</Label>
                  <select
                    id="new-member-dept"
                    value={newDepartmentId}
                    onChange={(event) => {
                      setNewDepartmentId(event.target.value);
                      setNewUnitIds([]);
                    }}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground"
                  >
                    {MOCK_DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="new-member-role">Rol</Label>
                  <select
                    id="new-member-role"
                    value={newRole}
                    onChange={(event) =>
                      setNewRole(event.target.value as MemberRole)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground"
                  >
                    <option value="member">Üye</option>
                    <option value="unit_captain">Birim Kaptanı</option>
                    <option value="department_captain">Departman Kaptanı</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-foreground">
                  Birimler (İsteğe bağlı — boş bırakılırsa birimsiz departman
                  üyesi olur)
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectableUnitsForNewMember.map((unit) => {
                    const selected = newUnitIds.includes(unit.id);
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleToggleNewUnit(unit.id)}
                        className={
                          selected
                            ? "inline-flex h-8 items-center rounded-lg border border-primary bg-primary px-3 text-xs font-medium text-primary-foreground"
                            : "inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                        }
                      >
                        {unit.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Geçici arayüz önizlemesi: gerçek hesap veya davet oluşturulmaz.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowAddForm(false);
                      setFormError(null);
                    }}
                  >
                    İptal
                  </Button>
                  <Button type="submit" size="sm">
                    Önizlemeye Ekle
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Search + Department/Unit + Role/Status Filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <MemberSearch value={searchQuery} onChange={setSearchQuery} />
          <MemberFilters
            roleFilter={roleFilter}
            statusFilter={statusFilter}
            onRoleFilterChange={setRoleFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </div>

        {(viewer.role === "team_captain" ||
          viewer.role === "department_captain") && (
          <div className="flex flex-wrap items-center gap-2.5">
            {viewer.role === "team_captain" && (
              <div className="relative w-full sm:w-52">
                <label htmlFor="member-dept-filter" className="sr-only">
                  Departmana göre filtrele
                </label>
                <select
                  id="member-dept-filter"
                  value={effectiveDepartmentId}
                  onChange={(event) => {
                    setDepartmentFilter(event.target.value);
                    setUnitFilter("all");
                  }}
                  className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <option value="all">Tüm Departmanlar</option>
                  {authorizedDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
            )}

            <div className="relative w-full sm:w-52">
              <label htmlFor="member-unit-filter" className="sr-only">
                Birime göre filtrele
              </label>
              <select
                id="member-unit-filter"
                value={effectiveUnitId}
                onChange={(event) => setUnitFilter(event.target.value)}
                className="h-9 w-full appearance-none rounded-lg border border-border bg-card pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <option value="all">Tüm Birimler</option>
                {authorizedUnits.map((unit) => (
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
          </div>
        )}
      </div>

      {previewFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{previewFeedback}</span>
        </div>
      )}

      <MemberTable
        members={filteredMembers}
        viewer={viewer}
        canManageOrg={capabilities.canManageOrganization}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onChangeRole={handleChangeRole}
        onToggleStatus={handleToggleStatus}
      />

      <p className="text-xs text-muted-foreground">
        Toplam {filteredMembers.length} / {scopedMembers.length} yetkili üye
        listeleniyor.{" "}
        {capabilities.canManageOrganization
          ? "Organizasyon ve rol atamaları geçici demo önizlemesidir; kendi hesabınız ve üst düzey roller değiştirilemez."
          : "Bu yetki düzeyinde üye listesi yalnızca kendi departman/birim kapsamınız için salt okunurdur."}
      </p>
    </div>
  );
}
