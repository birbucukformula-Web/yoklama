"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Info, Plus, Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { MemberFilters } from "@/src/features/captain/members/components/member-filters";
import { MemberSearch } from "@/src/features/captain/members/components/member-search";
import { MemberTable } from "@/src/features/captain/members/components/member-table";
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
  getAuthorizedDepartments,
  getAuthorizedScopeLabel,
  getAuthorizedUnits,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

export function MemberManagementView() {
  const {
    activeAccount,
    authorizedRoster,
    addRosterMember,
    updateRosterMemberRole,
    updateRosterMemberStatus,
  } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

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

  // Reason + confirmation state for account status changes
  const [pendingStatusTarget, setPendingStatusTarget] =
    useState<CaptainMemberRecord | null>(null);
  const [statusReason, setStatusReason] = useState("");
  const [isSecurityDeactivation, setIsSecurityDeactivation] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const authorizedDepartments = useMemo(
    () => getAuthorizedDepartments(viewer),
    [viewer]
  );

  const effectiveDepartmentId = authorizedDepartments.some(
    (d) => d.id === departmentFilter
  )
    ? departmentFilter
    : "all";

  const authorizedUnits = useMemo(
    () => getAuthorizedUnits(viewer, effectiveDepartmentId),
    [effectiveDepartmentId, viewer]
  );

  const effectiveUnitId =
    unitFilter === "unassigned" ||
    authorizedUnits.some((u) => u.id === unitFilter)
      ? unitFilter
      : "all";

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    roleFilter !== "all" ||
    statusFilter !== "all" ||
    effectiveDepartmentId !== "all" ||
    effectiveUnitId !== "all";

  const filteredMembers = authorizedRoster.filter((member) => {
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

  if (!viewer || !capabilities.canAccessManagementPanel) {
    return null;
  }

  function handleResetFilters() {
    setSearchQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setUnitFilter("all");
  }

  function handleChangeRole(memberId: string, nextRole: MemberRole) {
    const target = authorizedRoster.find((member) => member.id === memberId);
    const outcome = updateRosterMemberRole(memberId, nextRole);

    if (!outcome.ok) {
      setPreviewFeedback(outcome.error ?? "Rol güncellenemedi.");
      return;
    }

    if (target) {
      setPreviewFeedback(
        `${target.fullName} için rol "${getRoleLabel(nextRole)}" olarak güncellendi ve ortak demo durumuna işlendi.`
      );
    }
  }

  function handleRequestToggleStatus(memberId: string) {
    const target = authorizedRoster.find((member) => member.id === memberId);
    if (!target) return;
    setPendingStatusTarget(target);
    setStatusReason("");
    setIsSecurityDeactivation(false);
    setStatusError(null);
  }

  function handleConfirmStatusChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingStatusTarget) return;

    const nextStatus =
      pendingStatusTarget.accountStatus === "active" ? "inactive" : "active";

    const outcome = updateRosterMemberStatus(pendingStatusTarget.id, {
      nextStatus,
      reason: statusReason,
      isSecurityDeactivation:
        nextStatus === "inactive" ? isSecurityDeactivation : false,
    });

    if (!outcome.ok) {
      setStatusError(outcome.error ?? "Durum güncellenemedi.");
      return;
    }

    setPreviewFeedback(
      `${pendingStatusTarget.fullName} için hesap durumu "${nextStatus === "active" ? "Aktif" : "Pasif"}" olarak güncellendi ve işlem loguna kaydedildi (geçici demo önizlemesi).`
    );
    setPendingStatusTarget(null);
    setStatusReason("");
    setIsSecurityDeactivation(false);
    setStatusError(null);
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
    setFormError(null);

    const outcome = addRosterMember({
      fullName: newFullName,
      email: newEmail,
      departmentId: newDepartmentId,
      unitIds: newUnitIds,
      role: newRole,
    });

    if (!outcome.ok || !outcome.data) {
      setFormError(outcome.error ?? "Üye eklenemedi.");
      return;
    }

    setNewFullName("");
    setNewEmail("");
    setNewDepartmentId("dept-yazilim");
    setNewUnitIds(["unit-web"]);
    setNewRole("member");
    setShowAddForm(false);
    setPreviewFeedback(
      `"${outcome.data.fullName}" ortak üye listesine eklendi ve işlem loguna kaydedildi. Gerçek hesap veya davet e-postası oluşturulmadı.`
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
            Tüm ekip üyelerini, departman ve birim eşleştirmelerini yönetme.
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
              Yeni Üye Ekle (Davet Önizlemesi)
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
                  Şifre tanımlanmaz; gerçek sistemde davet bağlantısı gönderilir
                  (geçici demo önizlemesi).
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

      {pendingStatusTarget && (
        <Card className="border border-primary/35 bg-card ring-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Hesap Durumu Değişikliğini Onayla — {pendingStatusTarget.fullName}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleConfirmStatusChange}
              noValidate
              className="space-y-3"
            >
              <p className="text-xs text-muted-foreground">
                {pendingStatusTarget.accountStatus === "active"
                  ? "Bu hesap pasif duruma alınacaktır. Geçmiş yoklama kayıtları korunur; gerçek sistemde aktif oturumlar sonlandırılır."
                  : "Bu hesap yeniden aktif duruma alınacaktır."}
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="member-status-reason">Gerekçe (Zorunlu)</Label>
                <Input
                  id="member-status-reason"
                  type="text"
                  value={statusReason}
                  onChange={(event) => {
                    setStatusReason(event.target.value);
                    if (statusError) setStatusError(null);
                  }}
                  placeholder="Örn. Dönem arası izin veya ekip ayrılığı"
                  className="h-9 bg-background"
                />
              </div>

              {pendingStatusTarget.accountStatus === "active" && (
                <label className="flex items-center gap-2 text-xs text-foreground">
                  <input
                    type="checkbox"
                    checked={isSecurityDeactivation}
                    onChange={(event) =>
                      setIsSecurityDeactivation(event.target.checked)
                    }
                    className="size-4 rounded border-border accent-primary"
                  />
                  <span>
                    Güvenlik gerekçeli pasifleştirme (Departman Kaptanı bu
                    hesabı yeniden aktifleştiremez)
                  </span>
                </label>
              )}

              {statusError && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {statusError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPendingStatusTarget(null);
                    setStatusReason("");
                    setStatusError(null);
                  }}
                >
                  İptal
                </Button>
                <Button type="submit" size="sm">
                  {pendingStatusTarget.accountStatus === "active"
                    ? "Pasifleştirmeyi Onayla"
                    : "Aktifleştirmeyi Onayla"}
                </Button>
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

        <div className="flex flex-wrap items-center gap-2.5">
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
        members={filteredMembers as CaptainMemberRecord[]}
        viewer={viewer}
        canManageOrg={capabilities.canManageOrganization}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onChangeRole={handleChangeRole}
        onToggleStatus={handleRequestToggleStatus}
      />

      <p className="text-xs text-muted-foreground">
        Toplam {filteredMembers.length} / {authorizedRoster.length} yetkili üye
        listeleniyor. Organizasyon ve rol atamaları ortak demo durumunda tutulur;
        kendi hesabınız ve korumalı roller değiştirilemez.
      </p>
    </div>
  );
}
