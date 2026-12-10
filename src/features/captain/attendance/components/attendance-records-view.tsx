"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Eye,
  Shield,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { AttendanceDetailDialog } from "@/src/features/captain/attendance/components/attendance-detail-dialog";
import { AttendanceRecordsFilters } from "@/src/features/captain/attendance/components/attendance-records-filters";
import { AttendanceRecordsPagination } from "@/src/features/captain/attendance/components/attendance-records-pagination";
import { AttendanceRecordsTable } from "@/src/features/captain/attendance/components/attendance-records-table";
import { CorrectionRequestsPanel } from "@/src/features/captain/attendance/components/correction-requests-panel";
import type { AttendanceStatusFilter } from "@/src/features/captain/attendance/types/attendance-record";
import { buildRoutineAttendanceDayRows } from "@/src/features/captain/attendance/utils/attendance-governance";
import { getRoleLabel } from "@/src/features/organization/data/mock-organization";
import {
  ATTENDANCE_NON_EVALUATIVE_NOTE,
  canViewMemberAttendance,
  getAuthorizedDepartments,
  getAuthorizedScopeLabel,
  getAuthorizedUnits,
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";
import { memberRecordToAssignment } from "@/src/features/organization/utils/roster-state-helpers";

const PAGE_SIZE = 10;

type AttendanceWorkspaceTab = "routine" | "requests";

export function AttendanceRecordsView() {
  const {
    activeAccount,
    attendanceRecords,
    authorizedRoster,
    teamCorrectionRequests,
    getCanonicalAssignment,
    inspectAttendanceDetails,
    correctAttendanceRecord,
    resolveCorrectionRequest,
  } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const authorizedDepartments = useMemo(
    () => getAuthorizedDepartments(viewer),
    [viewer]
  );

  const [activeTab, setActiveTab] = useState<AttendanceWorkspaceTab>("routine");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("all");
  const [statusFilter, setStatusFilter] =
    useState<AttendanceStatusFilter>("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Scoped inspection dialog state (cleared on close)
  const [inspectTarget, setInspectTarget] = useState<{
    memberId: string;
    dateKey: string;
    nonce: number;
  } | null>(null);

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

  // Day-based, privacy-focused routine rows (zero timestamps, durations, or session counts)
  const routineRows = useMemo(
    () =>
      buildRoutineAttendanceDayRows({
        viewer,
        attendanceRecords,
        roster: authorizedRoster,
        correctionRequests: teamCorrectionRequests,
        lookupAssignment: getCanonicalAssignment,
      }),
    [
      attendanceRecords,
      authorizedRoster,
      getCanonicalAssignment,
      teamCorrectionRequests,
      viewer,
    ]
  );

  const availableDates = useMemo(
    () =>
      Array.from(
        new Map(routineRows.map((row) => [row.dateKey, row.dateLabel])).entries()
      ).map(([dateKey, label]) => ({ dateKey, label })),
    [routineRows]
  );

  const inspectableMembers = useMemo(
    () =>
      authorizedRoster
        .filter((member) =>
          canViewMemberAttendance(viewer, memberRecordToAssignment(member))
        )
        .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR")),
    [authorizedRoster, viewer]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    selectedDate !== "all" ||
    statusFilter !== "all" ||
    effectiveDepartmentId !== "all" ||
    effectiveUnitId !== "all";

  const filteredRows = routineRows.filter((row) => {
    if (
      effectiveDepartmentId !== "all" &&
      row.departmentId !== effectiveDepartmentId
    ) {
      return false;
    }

    if (effectiveUnitId === "unassigned") {
      if (row.unitIds.length > 0) return false;
    } else if (
      effectiveUnitId !== "all" &&
      !row.unitIds.includes(effectiveUnitId)
    ) {
      return false;
    }

    const matchesSearch =
      normalizedQuery.length === 0 ||
      row.memberFullName.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    const matchesDate = selectedDate === "all" || row.dateKey === selectedDate;
    const matchesStatus =
      statusFilter === "all" ||
      row.dayStatus === statusFilter ||
      (statusFilter === "needs_review" && row.hasNeedsReview);

    return matchesSearch && matchesDate && matchesStatus;
  });

  const needsReviewDayCount = routineRows.filter(
    (row) => row.hasNeedsReview
  ).length;
  const pendingRequestCount = teamCorrectionRequests.filter(
    (req) => req.status === "pending"
  ).length;

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startOffset = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredRows.slice(
    startOffset,
    startOffset + PAGE_SIZE
  );

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedDate("all");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setUnitFilter("all");
    setCurrentPage(1);
  }

  function handleOpenInspectDialog(memberId?: string, dateKey?: string) {
    const resolvedMemberId =
      memberId ?? inspectableMembers[0]?.id ?? "";
    const resolvedDateKey =
      dateKey ?? availableDates[0]?.dateKey ?? "2026-11-30";

    setInspectTarget((prev) => ({
      memberId: resolvedMemberId,
      dateKey: resolvedDateKey,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }

  const isAuthorizedTeamCaptain =
    Boolean(viewer) &&
    viewer?.role === "team_captain" &&
    capabilities.canAccessManagementPanel;

  if (!isAuthorizedTeamCaptain || !viewer) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Yoklama Kayıtları
          </h1>
          <p className="text-sm text-muted-foreground">
            Rutin görünüm gün bazlı ve gizlilik odaklıdır. Oturum detayları
            yalnızca seçilen üye ve tarih için denetim kaydıyla görüntülenir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 text-xs font-medium text-accent-foreground">
            <Shield className="size-3.5 text-primary" aria-hidden="true" />
            <span>
              {getRoleLabel(viewer.role)} · {scopeLabel}
            </span>
          </span>

          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenInspectDialog()}
            className="h-9 gap-1.5 px-3.5 text-xs font-medium"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span>Üye &amp; Tarih İncele</span>
          </Button>
        </div>
      </div>

      {/* Section Tabs: Routine Day-Based View & Correction Requests */}
      <div
        role="tablist"
        aria-label="Yoklama yönetimi bölümleri"
        className="inline-flex w-full flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-1 sm:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "routine"}
          onClick={() => setActiveTab("routine")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:flex-none",
            activeTab === "routine"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <CalendarDays className="size-3.5" aria-hidden="true" />
          <span>Gün Bazlı Yoklama</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "requests"}
          onClick={() => setActiveTab("requests")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:flex-none",
            activeTab === "requests"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <ClipboardList className="size-3.5" aria-hidden="true" />
          <span>Düzeltme Talepleri</span>
          {pendingRequestCount > 0 && (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                activeTab === "requests"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-accent text-accent-foreground"
              )}
            >
              {pendingRequestCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === "routine" ? (
        <div className="space-y-5">
          {/* Authorized Department & Unit Scope Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-52">
              <label htmlFor="attendance-dept-filter" className="sr-only">
                Departmana göre filtrele
              </label>
              <select
                id="attendance-dept-filter"
                value={effectiveDepartmentId}
                onChange={(event) => {
                  setDepartmentFilter(event.target.value);
                  setUnitFilter("all");
                  setCurrentPage(1);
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
              <label htmlFor="attendance-unit-filter" className="sr-only">
                Birime göre filtrele
              </label>
              <select
                id="attendance-unit-filter"
                value={effectiveUnitId}
                onChange={(event) => {
                  setUnitFilter(event.target.value);
                  setCurrentPage(1);
                }}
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

          <AttendanceRecordsFilters
            searchQuery={searchQuery}
            selectedDate={selectedDate}
            statusFilter={statusFilter}
            availableDates={availableDates}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
            onDateChange={(dateKey) => {
              setSelectedDate(dateKey);
              setCurrentPage(1);
            }}
            onStatusChange={(status) => {
              setStatusFilter(status);
              setCurrentPage(1);
            }}
          />

          {needsReviewDayCount > 0 && (
            <div
              role="status"
              className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-accent px-4 py-3 text-xs text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Çıkış taraması eksik olan {needsReviewDayCount} üye-gün kaydı
                  inceleme bekliyor.
                </span>
              </div>
              {statusFilter !== "needs_review" && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("needs_review");
                    setCurrentPage(1);
                  }}
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  Eksik Kayıtları Filtrele
                </button>
              )}
            </div>
          )}

          <AttendanceRecordsTable
            rows={paginatedRows}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onRequestInspect={(memberId, dateKey) =>
              handleOpenInspectDialog(memberId, dateKey)
            }
          />

          <AttendanceRecordsPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalCount={filteredRows.length}
            startIndex={filteredRows.length === 0 ? 0 : startOffset + 1}
            endIndex={startOffset + paginatedRows.length}
            onPageChange={setCurrentPage}
          />
        </div>
      ) : (
        <CorrectionRequestsPanel
          requests={teamCorrectionRequests}
          roster={authorizedRoster}
          attendanceRecords={attendanceRecords}
          onResolve={resolveCorrectionRequest}
        />
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        {ATTENDANCE_NON_EVALUATIVE_NOTE} Detaylı oturum incelemeleri ve gerekçeli
        yoklama düzeltmeleri otomatik olarak işlem loglarına eklenir; yalnızca
        yoklama değişikliği veya düzeltme talebi kararı ilgili üyeye bildirilir.
      </p>

      {inspectTarget && (
        <AttendanceDetailDialog
          key={`${inspectTarget.memberId}::${inspectTarget.dateKey}::${inspectTarget.nonce}`}
          open
          initialMemberId={inspectTarget.memberId}
          initialDateKey={inspectTarget.dateKey}
          selectableMembers={inspectableMembers}
          selectableDates={availableDates}
          canonicalAttendanceRecords={attendanceRecords}
          activeAccountId={activeAccount?.id ?? null}
          isAuthorizedTeamCaptain={isAuthorizedTeamCaptain}
          onClose={() => setInspectTarget(null)}
          onInspect={inspectAttendanceDetails}
          onCorrectRecord={correctAttendanceRecord}
        />
      )}
    </div>
  );
}
