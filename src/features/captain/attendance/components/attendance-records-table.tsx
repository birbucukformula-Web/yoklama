"use client";

import { ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { AttendanceStatusLabel } from "@/src/features/captain/attendance/components/attendance-status-label";
import { formatAttendanceDuration } from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";

interface AttendanceRecordsTableProps {
  records: EnrichedAttendanceRecord[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function AttendanceRecordsTable({
  records,
  hasActiveFilters,
  onResetFilters,
}: AttendanceRecordsTableProps) {
  if (records.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ClipboardCheck className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Eşleşen yoklama kaydı bulunamadı.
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
                <th className="px-4 py-3 font-medium">Tarih</th>
                <th className="px-4 py-3 font-medium">Atölye Oturumu</th>
                <th className="px-4 py-3 font-medium">Giriş</th>
                <th className="px-4 py-3 font-medium">Çıkış</th>
                <th className="px-4 py-3 font-medium">Süre</th>
                <th className="px-5 py-3 text-right font-medium">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((record) => (
                <tr key={record.id} className="text-foreground">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={record.memberAvatar} frameless />
                      </div>
                      <span className="font-medium whitespace-nowrap">
                        {record.memberFullName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                    {record.dateLabel}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {record.sessionTitle}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums whitespace-nowrap">
                    {record.checkInTime}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums whitespace-nowrap">
                    {record.checkOutTime ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                    {formatAttendanceDuration(
                      record.durationMinutes,
                      record.status
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <AttendanceStatusLabel status={record.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents page-level horizontal overflow at 375px */}
        <div className="divide-y divide-border md:hidden">
          {records.map((record) => (
            <div key={record.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="size-8 shrink-0">
                    <AvatarPreview config={record.memberAvatar} frameless />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {record.memberFullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {record.dateLabel} · {record.sessionTitle}
                    </p>
                  </div>
                </div>

                <AttendanceStatusLabel
                  status={record.status}
                  className="shrink-0"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-[11px]">
                <div>
                  <p className="text-muted-foreground">Giriş</p>
                  <p className="font-medium text-foreground tabular-nums">
                    {record.checkInTime}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Çıkış</p>
                  <p className="font-medium text-foreground tabular-nums">
                    {record.checkOutTime ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Süre</p>
                  <p className="font-medium text-foreground">
                    {formatAttendanceDuration(
                      record.durationMinutes,
                      record.status
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
