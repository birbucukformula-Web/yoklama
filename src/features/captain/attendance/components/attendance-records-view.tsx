"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ChevronDown, Shield } from "lucide-react";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { AttendanceRecordsFilters } from "@/src/features/captain/attendance/components/attendance-records-filters";
import { AttendanceRecordsPagination } from "@/src/features/captain/attendance/components/attendance-records-pagination";
import { AttendanceRecordsTable } from "@/src/features/captain/attendance/components/attendance-records-table";
import type { AttendanceStatusFilter } from "@/src/features/captain/attendance/types/attendance-record";
import {
  getMemberAssignment,
  getRoleLabel,
} from "@/src/features/organization/data/mock-organization";
import {
  canViewMemberIdAttendance,
  getAuthorizedDepartments,
  getAuthorizedScopeLabel,
  getAuthorizedUnits,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const PAGE_SIZE = 10;

export function AttendanceRecordsView() {
  const { activeAccount, attendanceRecords } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const scopeLabel = getAuthorizedScopeLabel(viewer);

  const authorizedDepartments = useMemo(
    () => getAuthorizedDepartments(viewer),
    [viewer]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("all");
  const [statusFilter, setStatusFilter] =
    useState<AttendanceStatusFilter>("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Clamp filters to viewer's authorized scope so manipulated selections cannot leak data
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
    unitFilter === "unassigned" ||
    authorizedUnits.some((u) => u.id === unitFilter)
      ? unitFilter
      : "all";

  // Pre-filter strictly through centralized privacy & organizational scope rules
  const authorizedRecords = useMemo(
    () =>
      attendanceRecords.filter((record) =>
        canViewMemberIdAttendance(viewer, record.memberId)
      ),
    [attendanceRecords, viewer]
  );

  const availableDates = useMemo(
    () =>
      Array.from(
        new Map(
          authorizedRecords.map((record) => [record.dateKey, record.dateLabel])
        ).entries()
      ).map(([dateKey, label]) => ({ dateKey, label })),
    [authorizedRecords]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    selectedDate !== "all" ||
    statusFilter !== "all" ||
    (viewer.role === "team_captain" && effectiveDepartmentId !== "all") ||
    effectiveUnitId !== "all";

  const filteredRecords = authorizedRecords.filter((record) => {
    const assignment = getMemberAssignment(record.memberId);

    if (
      effectiveDepartmentId !== "all" &&
      assignment.departmentId !== effectiveDepartmentId
    ) {
      return false;
    }

    if (effectiveUnitId === "unassigned") {
      if (assignment.unitIds.length > 0) return false;
    } else if (
      effectiveUnitId !== "all" &&
      !assignment.unitIds.includes(effectiveUnitId)
    ) {
      return false;
    }

    const matchesSearch =
      normalizedQuery.length === 0 ||
      record.memberFullName
        .toLocaleLowerCase("tr-TR")
        .includes(normalizedQuery) ||
      record.sessionTitle.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    const matchesDate =
      selectedDate === "all" || record.dateKey === selectedDate;
    const matchesStatus =
      statusFilter === "all" || record.status === statusFilter;

    return matchesSearch && matchesDate && matchesStatus;
  });

  const needsReviewCount = authorizedRecords.filter(
    (record) => record.status === "needs_review"
  ).length;

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startOffset = (safePage - 1) * PAGE_SIZE;
  const paginatedRecords = filteredRecords.slice(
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

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Yoklama Kayıtları
          </h1>
          <p className="text-sm text-muted-foreground">
            Yetkili kapsamınız dahilindeki detaylı atölye yoklama kayıtları.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground">
          <Shield className="size-3.5 text-primary" aria-hidden="true" />
          <span>
            {getRoleLabel(viewer.role)} · {scopeLabel}
          </span>
        </span>
      </div>

      {/* Authorized Department & Unit Scope Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        {viewer.role === "team_captain" && (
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
        )}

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

      {needsReviewCount > 0 && (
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
              Yetkili kapsamınızda çıkış taraması eksik olan {needsReviewCount}{" "}
              kayıt inceleme bekliyor.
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
        records={paginatedRecords}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      <AttendanceRecordsPagination
        currentPage={safePage}
        totalPages={totalPages}
        totalCount={filteredRecords.length}
        startIndex={filteredRecords.length === 0 ? 0 : startOffset + 1}
        endIndex={startOffset + paginatedRecords.length}
        onPageChange={setCurrentPage}
      />

      <p className="text-xs text-muted-foreground">
        Not: Yalnızca yetkili organizasyon kapsamınız ve gizlilik kurallarınız
        dahilindeki kayıtlar gösterilir. Eş düzey veya üst düzey kaptanların
        bireysel yoklama kayıtları gizlidir. Gerçek yetkilendirme ve RLS Faz 05
        aşamasında eklenecektir.
      </p>
    </div>
  );
}
