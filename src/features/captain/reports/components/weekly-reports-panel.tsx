"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CalendarCheck,
  Check,
  HelpCircle,
  Info,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { WeeklyDayAttendanceStatus } from "@/src/features/captain/reports/types/report";
import {
  ROLLING_WEEK_WINDOWS,
  buildWeeklyReportFromAttendance,
} from "@/src/features/captain/reports/utils/report-calculations";
import {
  ATTENDANCE_NON_EVALUATIVE_NOTE,
  MULTI_UNIT_DEDUPLICATION_NOTE,
  PROVISIONAL_DAY_CALCULATION_NOTE,
  UNIT_CAPTAIN_WEEKLY_WINDOW_WEEKS,
} from "@/src/features/organization/utils/access-scope";

interface WeeklyReportsPanelProps {
  scopeLabel: string;
  authorizedTotalMembers: number;
  authorizedRecords: readonly EnrichedAttendanceRecord[];
  isUnitCaptain: boolean;
}

function DayStatusIndicator({
  status,
  dayFullLabel,
}: {
  status: WeeklyDayAttendanceStatus;
  dayFullLabel: string;
}) {
  if (status === "attended") {
    return (
      <span
        title={`${dayFullLabel}: Katıldı`}
        aria-label={`${dayFullLabel}: Katıldı`}
        className="inline-flex size-6 items-center justify-center rounded-md border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
      >
        <Check className="size-3.5" aria-hidden="true" />
      </span>
    );
  }

  if (status === "unresolved") {
    return (
      <span
        title={`${dayFullLabel}: İnceleme bekliyor`}
        aria-label={`${dayFullLabel}: İnceleme bekliyor`}
        className="inline-flex size-6 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
      >
        <HelpCircle className="size-3.5" aria-hidden="true" />
      </span>
    );
  }

  // Neutral indicator for days with no recorded attendance — never red.
  return (
    <span
      title={`${dayFullLabel}: Kayıt yok`}
      aria-label={`${dayFullLabel}: Kayıt yok`}
      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground/60"
    >
      —
    </span>
  );
}

export function WeeklyReportsPanel({
  scopeLabel,
  authorizedTotalMembers,
  authorizedRecords,
  isUnitCaptain,
}: WeeklyReportsPanelProps) {
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>(
    ROLLING_WEEK_WINDOWS[0].weekKey
  );

  const selectedWindow =
    ROLLING_WEEK_WINDOWS.find((w) => w.weekKey === selectedWeekKey) ??
    ROLLING_WEEK_WINDOWS[0];

  const weeklyReport = useMemo(
    () =>
      buildWeeklyReportFromAttendance({
        window: selectedWindow,
        scopeLabel,
        totalMembers: authorizedTotalMembers,
        authorizedRecords,
      }),
    [authorizedRecords, authorizedTotalMembers, scopeLabel, selectedWindow]
  );

  return (
    <div className="space-y-5">
      {/* Rolling 4-week selector */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Haftalık dönem seçimi"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ROLLING_WEEK_WINDOWS.map((win) => {
            const isActive = win.weekKey === selectedWindow.weekKey;
            return (
              <button
                key={win.weekKey}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedWeekKey(win.weekKey)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Calendar className="size-3.5" aria-hidden="true" />
                <span>{win.weekLabel}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-muted-foreground">
          {isUnitCaptain
            ? `Geçici erişim penceresi: Son ${UNIT_CAPTAIN_WEEKLY_WINDOW_WEEKS} hafta · ${weeklyReport.timezoneLabel}`
            : `Haftalık gün bazlı özet · ${scopeLabel} · ${weeklyReport.timezoneLabel}`}
        </span>
      </div>

      {/* Three day-based summary KPI cards (no individual durations, no session counts) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <CalendarCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Toplam Katılım Günü
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {weeklyReport.totalAttendanceDays} gün
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Users className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Katılan Üye
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {weeklyReport.participatingMemberCount} /{" "}
                {weeklyReport.totalMembers}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card py-0 ring-0">
          <CardContent className="flex items-center gap-3.5 p-4 sm:p-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Calendar className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Aktif Atölye Günü
              </p>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {weeklyReport.activeWorkshopDayCount} gün
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Neutral status note for active / unresolved records */}
      {(weeklyReport.activeSessionCount > 0 ||
        weeklyReport.unresolvedSessionCount > 0) && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            {weeklyReport.activeSessionCount > 0 &&
              `${weeklyReport.activeSessionCount} devam eden aktif oturum tamamlanan katılım günlerine dahil edilmedi. `}
            {weeklyReport.unresolvedSessionCount > 0 &&
              `Çıkış taraması eksik ${weeklyReport.unresolvedSessionCount} kayıt tamamlanan günlere dahil edilmedi ve nötr inceleme işaretiyle gösterildi.`}
          </span>
        </div>
      )}

      {/* Alphabetical weekly day-indicator table (no durations, no timestamps, no red absence indicators) */}
      <Card className="border border-border bg-card py-0 ring-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base font-semibold text-foreground">
              Haftalık Gün Bazlı Katılım Özeti — {weeklyReport.weekLabel}
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              {weeklyReport.scopeLabel} · Alfabetik sıralama
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {weeklyReport.memberSummaries.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-muted-foreground">
              Bu hafta için yetkili kapsamınızda tamamlanmış veya inceleme
              bekleyen katılım günü kaydı bulunmuyor.
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="px-5 py-3 font-medium">Üye Adı Soyadı</th>
                      {weeklyReport.weekDays.map((day) => (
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
                      <th className="px-5 py-3 text-right font-medium">
                        Toplam Gün
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {weeklyReport.memberSummaries.map((row) => (
                      <tr key={row.memberId} className="text-foreground">
                        <td className="px-5 py-3 font-medium whitespace-nowrap">
                          {row.fullName}
                        </td>
                        {weeklyReport.weekDays.map((day, idx) => (
                          <td
                            key={day.dateKey}
                            className="px-2 py-3 text-center"
                          >
                            <DayStatusIndicator
                              status={row.dayIndicators[idx] ?? "none"}
                              dayFullLabel={day.fullLabel}
                            />
                          </td>
                        ))}
                        <td className="px-5 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                          {row.attendanceDayCount} gün
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile stacked cards — prevents horizontal overflow at 320px/375px */}
              <div className="divide-y divide-border md:hidden">
                {weeklyReport.memberSummaries.map((row) => (
                  <div key={row.memberId} className="space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-foreground">
                        {row.fullName}
                      </p>
                      <span className="text-xs font-semibold text-foreground tabular-nums">
                        {row.attendanceDayCount} gün
                      </span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 rounded-lg border border-border bg-background p-2">
                      {weeklyReport.weekDays.map((day, idx) => (
                        <div
                          key={day.dateKey}
                          className="flex flex-col items-center gap-1"
                        >
                          <span className="text-[10px] font-medium text-muted-foreground">
                            {day.shortWeekday}
                          </span>
                          <DayStatusIndicator
                            status={row.dayIndicators[idx] ?? "none"}
                            dayFullLabel={day.fullLabel}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Neutral indicator legend + governance & provisional rule notes */}
      <div className="space-y-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border pb-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
            </span>
            <span>Katılım kaydedildi</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded border border-border bg-muted text-muted-foreground">
              <HelpCircle className="size-3" aria-hidden="true" />
            </span>
            <span>İnceleme bekliyor</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded text-muted-foreground/60">
              —
            </span>
            <span>Kayıt yok</span>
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
            {weeklyReport.hasMultiUnitOverlap && (
              <p>{MULTI_UNIT_DEDUPLICATION_NOTE}</p>
            )}
            {isUnitCaptain && (
              <p>
                Birim kaptanı görünümünde yalnızca sorumlu olduğunuz birimdeki
                üyelerin haftalık gün bazlı özetleri gösterilir; bireysel
                süreler, giriş/çıkış saatleri ve aylık PDF arşivi bu rolde
                kapalıdır.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
