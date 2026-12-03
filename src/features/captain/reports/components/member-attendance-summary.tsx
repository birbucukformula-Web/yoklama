"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type { MemberMonthlyAttendanceSummary } from "@/src/features/captain/reports/types/report";
import { formatTotalDuration } from "@/src/features/captain/reports/utils/report-calculations";

interface MemberAttendanceSummaryProps {
  periodLabel: string;
  summaries: MemberMonthlyAttendanceSummary[];
}

export function MemberAttendanceSummary({
  periodLabel,
  summaries,
}: MemberAttendanceSummaryProps) {
  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardHeader className="px-5 pt-5 pb-3">
        <CardTitle className="text-base font-semibold text-foreground">
          Üye Katılım Özeti — {periodLabel}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {/* Desktop & tablet table (alphabetical order — no rankings or leaderboards) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Üye</th>
                <th className="px-4 py-3 font-medium">Tamamlanan Oturum</th>
                <th className="px-4 py-3 font-medium">Toplam Süre</th>
                <th className="px-5 py-3 text-right font-medium">
                  İnceleme Bekleyen
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {summaries.map((item) => (
                <tr key={item.memberId} className="text-foreground">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={item.avatar} frameless />
                      </div>
                      <span className="font-medium whitespace-nowrap">
                        {item.fullName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {item.completedSessions}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {formatTotalDuration(item.completedDurationMinutes)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {item.unresolvedSessions > 0 ? (
                      <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                        {item.unresolvedSessions} çıkış eksik
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list — prevents horizontal overflow at 375px */}
        <div className="divide-y divide-border border-t border-border md:hidden">
          {summaries.map((item) => (
            <div key={item.memberId} className="space-y-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="size-8 shrink-0">
                    <AvatarPreview config={item.avatar} frameless />
                  </div>
                  <span className="truncate text-sm font-medium text-foreground">
                    {item.fullName}
                  </span>
                </div>

                {item.unresolvedSessions > 0 && (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                    {item.unresolvedSessions} çıkış eksik
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs">
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Tamamlanan Oturum
                  </p>
                  <p className="font-semibold text-foreground tabular-nums">
                    {item.completedSessions}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Toplam Süre
                  </p>
                  <p className="font-semibold text-foreground tabular-nums">
                    {formatTotalDuration(item.completedDurationMinutes)}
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
