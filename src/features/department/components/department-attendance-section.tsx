"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Search,
  Users,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import { ROLLING_WEEK_WINDOWS } from "@/src/features/captain/reports/utils/report-calculations";
import {
  DEPARTMENT_WEEK_RELATIVE_LABELS,
  buildDepartmentWeeklyAttendanceGrid,
  clampDepartmentWeekIndex,
  type DepartmentAttendanceDayState,
} from "@/src/features/department/utils/department-attendance";
import { getUnitName } from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  OrganizationUnit,
} from "@/src/features/organization/types/organization";
import {
  ATTENDANCE_NON_EVALUATIVE_NOTE,
  DEPARTMENT_WEEKLY_ATTENDANCE_WINDOW_WEEKS,
  MULTI_UNIT_DEDUPLICATION_NOTE,
  PROVISIONAL_DAY_CALCULATION_NOTE,
} from "@/src/features/organization/utils/access-scope";

interface DepartmentAttendanceSectionProps {
  viewer: AccessViewer;
  departmentName: string;
  departmentUnits: readonly OrganizationUnit[];
  manageableMembers: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
}

function DayCellIndicator({
  state,
  dayFullLabel,
}: {
  state: DepartmentAttendanceDayState;
  dayFullLabel: string;
}) {
  if (state === "attended") {
    return (
      <span
        data-day-state="attended"
        title={`${dayFullLabel}: Katılım kaydedildi`}
        aria-label={`${dayFullLabel}: Katılım kaydedildi`}
        className="inline-flex size-6 items-center justify-center rounded-md border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
      >
        <Check className="size-3.5" aria-hidden="true" />
      </span>
    );
  }

  if (state === "unfinished_or_future") {
    return (
      <span
        data-day-state="unfinished_or_future"
        title={`${dayFullLabel}: Tamamlanmamış veya gelecek gün`}
        aria-label={`${dayFullLabel}: Tamamlanmamış veya gelecek gün`}
        className="inline-flex size-6 items-center justify-center rounded-md"
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-muted-foreground/50"
        />
      </span>
    );
  }

  // Neutral dash for past days without a qualifying completed record — never red.
  return (
    <span
      data-day-state="none"
      title={`${dayFullLabel}: Kayıt yok`}
      aria-label={`${dayFullLabel}: Kayıt yok`}
      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground/60"
    >
      —
    </span>
  );
}

export function DepartmentAttendanceSection({
  viewer,
  departmentName,
  departmentUnits,
  manageableMembers,
  attendanceRecords,
}: DepartmentAttendanceSectionProps) {
  // 0 = current week, 1 = previous week, 2 = two weeks ago, 3 = three weeks ago
  const [weekIndex, setWeekIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [unitFilter, setUnitFilter] = useState("all");

  const maxWeekIndex = ROLLING_WEEK_WINDOWS.length - 1;
  const safeWeekIndex = clampDepartmentWeekIndex(weekIndex);

  const grid = useMemo(
    () =>
      buildDepartmentWeeklyAttendanceGrid({
        viewer,
        manageableMembers,
        attendanceRecords,
        weekIndex: safeWeekIndex,
      }),
    [attendanceRecords, manageableMembers, safeWeekIndex, viewer]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const visibleRows = useMemo(() => {
    return grid.rows.filter((row) => {
      if (unitFilter === "unassigned") {
        if (row.unitIds.length > 0) return false;
      } else if (unitFilter !== "all" && !row.unitIds.includes(unitFilter)) {
        return false;
      }

      if (normalizedQuery.length > 0) {
        return row.fullName.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
      }

      return true;
    });
  }, [grid.rows, normalizedQuery, unitFilter]);

  const hasFilters = normalizedQuery.length > 0 || unitFilter !== "all";

  function handleSelectWeek(nextIndex: number) {
    setWeekIndex(clampDepartmentWeekIndex(nextIndex));
  }

  return (
    <div className="space-y-4">
      {/* 4-week rolling navigation strictly bounded to current week + previous 3 weeks */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {grid.window.weekLabel}
              </p>
              <p className="text-xs text-muted-foreground">
                {DEPARTMENT_WEEK_RELATIVE_LABELS[safeWeekIndex]} · Son{" "}
                {DEPARTMENT_WEEKLY_ATTENDANCE_WINDOW_WEEKS} haftalık pencere (
                {grid.timezoneLabel})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeWeekIndex >= maxWeekIndex}
              onClick={() => handleSelectWeek(safeWeekIndex + 1)}
              className="h-8 gap-1 text-xs"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              <span>Önceki Hafta</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeWeekIndex <= 0}
              onClick={() => handleSelectWeek(safeWeekIndex - 1)}
              className="h-8 gap-1 text-xs"
            >
              <span>Sonraki Hafta</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Haftalık dönem seçimi"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ROLLING_WEEK_WINDOWS.map((win, idx) => {
            const isSelected = idx === safeWeekIndex;
            return (
              <button
                key={win.weekKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectWeek(idx)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <span>{DEPARTMENT_WEEK_RELATIVE_LABELS[idx]}</span>
                <span
                  className={cn(
                    "hidden text-[11px] sm:inline",
                    isSelected
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground"
                  )}
                >
                  ({win.weekLabel})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation-only search and own-department unit filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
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
            aria-label="Yoklama tablosunda üye ara"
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
          <label htmlFor="dept-attendance-unit-filter" className="sr-only">
            Birime göre filtrele
          </label>
          <select
            id="dept-attendance-unit-filter"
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
      </div>

      {/* Privacy-focused day-based attendance grid (locally scrollable on narrow screens) */}
      <Card className="border border-border bg-card py-0 ring-0">
        <CardHeader className="border-b border-border px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base font-semibold text-foreground">
              Haftalık Gün Bazlı Yoklama — {grid.window.weekLabel}
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              {departmentName} Departmanı · Alfabetik sıralama
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {visibleRows.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Users className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Eşleşen üye bulunamadı.
              </p>
              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setUnitFilter("all");
                  }}
                >
                  Filtreleri Temizle
                </Button>
              )}
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium sm:px-5">
                      Üye &amp; Birimler
                    </th>
                    {grid.weekDays.map((day) => (
                      <th
                        key={day.dateKey}
                        className="px-2 py-3 text-center font-medium"
                      >
                        <div className="flex flex-col items-center leading-tight">
                          <span>{day.shortWeekday}</span>
                          <span className="text-[10px] font-normal text-muted-foreground/80 tabular-nums">
                            {day.dayNumber}
                          </span>
                        </div>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right font-medium sm:px-5">
                      Toplam
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleRows.map((row) => (
                    <tr key={row.memberId} className="text-foreground">
                      <td className="px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 shrink-0">
                            <AvatarPreview config={row.avatar} frameless />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="truncate text-sm font-medium text-foreground">
                              {row.fullName}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {row.unitIds.length === 0 ? (
                                <span className="inline-flex items-center rounded border border-dashed border-border bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                  Birimsiz
                                </span>
                              ) : (
                                row.unitIds.map((unitId) => (
                                  <span
                                    key={unitId}
                                    className="inline-flex items-center rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                                  >
                                    {getUnitName(unitId)}
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      {grid.weekDays.map((day, dayIdx) => (
                        <td
                          key={day.dateKey}
                          className="px-2 py-3 text-center"
                        >
                          <DayCellIndicator
                            state={row.dayStates[dayIdx] ?? "none"}
                            dayFullLabel={day.fullLabel}
                          />
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums sm:px-5">
                        {row.attendanceDayCount} gün
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Neutral indicator legend + non-evaluative privacy notice */}
      <div className="space-y-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border pb-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
            </span>
            <span>Tamamlanan katılım günü</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded text-muted-foreground/60">
              —
            </span>
            <span>Kayıt yok</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-muted-foreground/50"
              />
            </span>
            <span>Tamamlanmamış veya gelecek gün</span>
          </span>
        </div>

        <div className="flex items-start gap-2">
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-foreground">
              {ATTENDANCE_NON_EVALUATIVE_NOTE}
            </p>
            <p>{PROVISIONAL_DAY_CALCULATION_NOTE}</p>
            {grid.hasMultiUnitMember && <p>{MULTI_UNIT_DEDUPLICATION_NOTE}</p>}
            <p>
              Gizlilik ilkesi gereği bu görünümde giriş-çıkış saatleri, oturum
              süreleri, oturum sayıları, dışa aktarma seçenekleri ve diğer
              kaptanların yoklama kayıtları yer almaz.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
