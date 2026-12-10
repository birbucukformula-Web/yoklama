"use client";

import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { CaptainAttendanceRecord } from "@/src/features/captain/dashboard/types/captain-dashboard";

interface RecentAttendanceProps {
  records: CaptainAttendanceRecord[];
}

/**
 * Team-captain routine overview of today's day-level participation status.
 * Privacy-focused: excludes check-in/check-out timestamps and session durations;
 * detailed session timestamps are available only via audited inspection in /captain/attendance.
 */
export function RecentAttendance({ records }: RecentAttendanceProps) {
  // Defensively exclude active live sessions so hidden/unset participants are never listed here.
  const completedRecords = records.filter(
    (record) => record.status !== "active"
  );

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <ClipboardCheck className="size-4 text-primary" aria-hidden="true" />
          <span>Günlük Katılım Özeti</span>
        </CardTitle>
        <Link
          href="/captain/attendance"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-opacity hover:opacity-80"
        >
          <span>Yoklama Kayıtları</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="pt-2">
        {completedRecords.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            Bugün tamamlanan katılım kaydı bulunmuyor.
          </p>
        ) : (
          <>
            {/* Desktop & tablet day-based summary table (completed records only; no timestamps/durations/active presence) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pr-3 font-medium">Üye</th>
                    <th className="px-3 py-2.5 font-medium">Tarih</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {completedRecords.map((record) => (
                    <tr key={record.id} className="text-foreground">
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="size-7 shrink-0">
                            <AvatarPreview config={record.avatar} frameless />
                          </div>
                          <span className="font-medium">{record.fullName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {record.attendanceDate}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground"
                          )}
                        >
                          Tamamlandı
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked list — day-level completed status only */}
            <div className="divide-y divide-border md:hidden">
              {completedRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="size-7 shrink-0">
                      <AvatarPreview config={record.avatar} frameless />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {record.fullName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {record.attendanceDate}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                    )}
                  >
                    Tamamlandı
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
