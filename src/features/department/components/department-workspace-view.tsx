"use client";

import { useMemo, useState } from "react";
import { Building2, ClipboardCheck, Layers, UserCheck, Users } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent } from "@/components/ui/card";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { DepartmentAttendanceSection } from "@/src/features/department/components/department-attendance-section";
import { DepartmentMembersSection } from "@/src/features/department/components/department-members-section";
import {
  getDepartmentName,
  getUnitsByDepartment,
} from "@/src/features/organization/data/mock-organization";
import {
  canAccessDepartmentRoute,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

type DepartmentTabId = "members" | "attendance";

export function DepartmentWorkspaceView() {
  const {
    activeAccount,
    departmentManageableRoster,
    attendanceRecords,
    addRosterMember,
    updateRosterMemberUnits,
    updateRosterMemberStatus,
  } = useMemberAvatar();
  const [activeTab, setActiveTab] = useState<DepartmentTabId>("members");

  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const authorized = canAccessDepartmentRoute(viewer);
  const managedDepartmentId = viewer?.managedDepartmentId ?? null;

  const departmentUnits = useMemo(
    () =>
      managedDepartmentId ? getUnitsByDepartment(managedDepartmentId) : [],
    [managedDepartmentId]
  );

  // Neutral department summary counts derived strictly from manageable ordinary members
  const totalManageableMembers = departmentManageableRoster.length;
  const activeManageableMembers = useMemo(
    () =>
      departmentManageableRoster.filter(
        (member) => member.accountStatus === "active"
      ).length,
    [departmentManageableRoster]
  );

  if (!viewer || !authorized || !managedDepartmentId) {
    return null;
  }

  const departmentName = getDepartmentName(managedDepartmentId);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Departmanım
          </h1>
          <p className="text-sm text-muted-foreground">
            {departmentName} Departmanı standart üye yönetimi ve haftalık gün
            bazlı yoklama görünümü.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground">
          <Building2 className="size-3.5 text-primary" aria-hidden="true" />
          <span>{departmentName} Departmanı</span>
        </span>
      </div>

      {/* Three neutral scope-derived summary cards (no live counts, rankings, or private stats) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Users className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Toplam Üye
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {totalManageableMembers}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <UserCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Aktif Üye
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {activeManageableMembers}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Layers className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Birim Sayısı
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {departmentUnits.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two-tab workspace switch: Üyeler & Yoklama */}
      <div
        role="tablist"
        aria-label="Departmanım sekmeleri"
        className="inline-flex w-full items-center gap-1 rounded-lg border border-border bg-card p-1 sm:w-fit"
      >
        <button
          type="button"
          role="tab"
          id="dept-tab-members"
          aria-selected={activeTab === "members"}
          aria-controls="dept-panel-members"
          onClick={() => setActiveTab("members")}
          className={cn(
            "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:flex-initial",
            activeTab === "members"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Users className="size-3.5" aria-hidden="true" />
          <span>Üyeler</span>
        </button>

        <button
          type="button"
          role="tab"
          id="dept-tab-attendance"
          aria-selected={activeTab === "attendance"}
          aria-controls="dept-panel-attendance"
          onClick={() => setActiveTab("attendance")}
          className={cn(
            "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:flex-initial",
            activeTab === "attendance"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <ClipboardCheck className="size-3.5" aria-hidden="true" />
          <span>Yoklama</span>
        </button>
      </div>

      {activeTab === "members" ? (
        <section
          id="dept-panel-members"
          role="tabpanel"
          aria-labelledby="dept-tab-members"
        >
          <DepartmentMembersSection
            departmentId={managedDepartmentId}
            departmentName={departmentName}
            departmentUnits={departmentUnits}
            members={departmentManageableRoster}
            onAddMember={addRosterMember}
            onUpdateUnits={updateRosterMemberUnits}
            onUpdateStatus={updateRosterMemberStatus}
          />
        </section>
      ) : (
        <section
          id="dept-panel-attendance"
          role="tabpanel"
          aria-labelledby="dept-tab-attendance"
        >
          <DepartmentAttendanceSection
            viewer={viewer}
            departmentName={departmentName}
            departmentUnits={departmentUnits}
            manageableMembers={departmentManageableRoster}
            attendanceRecords={attendanceRecords}
          />
        </section>
      )}
    </div>
  );
}
