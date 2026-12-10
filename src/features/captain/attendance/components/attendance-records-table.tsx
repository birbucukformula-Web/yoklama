"use client";

import { ClipboardCheck, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { AttendanceStatusLabel } from "@/src/features/captain/attendance/components/attendance-status-label";
import type { RoutineAttendanceDayRow } from "@/src/features/captain/attendance/utils/attendance-governance";

interface AttendanceRecordsTableProps {
  rows: readonly RoutineAttendanceDayRow[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onRequestInspect: (memberId: string, dateKey: string) => void;
}

/**
 * Day-based, privacy-focused routine attendance table for Team Captain.
 * Strictly displays member identity, organizational context, calendar date,
 * day-level attendance status, and a targeted inspection trigger — never raw
 * timestamps, durations, session counts, or performance rankings.
 */
export function AttendanceRecordsTable({
  rows,
  hasActiveFilters,
  onResetFilters,
  onRequestInspect,
}: AttendanceRecordsTableProps) {
  if (rows.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ClipboardCheck className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Eşleşen gün bazlı yoklama kaydı bulunamadı.
            </p>
            <p className="text-xs text-muted-foreground">
              Arama metnini, tarih veya durum filtresini değiştirerek tekrar
              dene.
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
        {/* Desktop & tablet table with self-contained horizontal scroll */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Üye</th>
                <th className="px-4 py-3 font-medium">Departman / Birim</th>
                <th className="px-4 py-3 font-medium">Tarih</th>
                <th className="px-4 py-3 font-medium">Gün Durumu</th>
                <th className="px-5 py-3 text-right font-medium">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr
                  key={row.key}
                  data-routine-row-key={row.key}
                  className="text-foreground"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={row.memberAvatar} frameless />
                      </div>
                      <span className="font-medium whitespace-nowrap">
                        {row.memberFullName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-muted-foreground whitespace-nowrap">
                        {row.departmentName}
                      </span>
                      {row.unitNames.length > 0 ? (
                        row.unitNames.map((unitName) => (
                          <span
                            key={unitName}
                            className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                          >
                            {unitName}
                          </span>
                        ))
                      ) : (
                        <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
                          Birimsiz
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                    {row.dateLabel}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <AttendanceStatusLabel status={row.dayStatus} />
                      {row.hasPendingCorrectionRequest && (
                        <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground whitespace-nowrap">
                          Talep Bekliyor
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onRequestInspect(row.memberId, row.dateKey)
                      }
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      <span>Yoklama Detayları</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents page-level horizontal overflow at 320px/375px */}
        <div className="divide-y divide-border md:hidden">
          {rows.map((row) => (
            <div
              key={row.key}
              data-routine-card-key={row.key}
              className="space-y-3 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="size-8 shrink-0">
                    <AvatarPreview config={row.memberAvatar} frameless />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {row.memberFullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.dateLabel} · {row.departmentName}
                    </p>
                  </div>
                </div>

                <AttendanceStatusLabel
                  status={row.dayStatus}
                  className="shrink-0"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {row.unitNames.length > 0 ? (
                  row.unitNames.map((unitName) => (
                    <span
                      key={unitName}
                      className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                    >
                      {unitName}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
                    Birimsiz
                  </span>
                )}
                {row.hasPendingCorrectionRequest && (
                  <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                    Talep Bekliyor
                  </span>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRequestInspect(row.memberId, row.dateKey)}
                className="h-8 w-full gap-1.5 text-xs"
              >
                <Eye className="size-3.5" aria-hidden="true" />
                <span>Yoklama Detayları</span>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
