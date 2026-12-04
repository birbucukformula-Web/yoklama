"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type {
  CalendarMonthWeek,
  MemberMonthlyAttendanceSummary,
} from "@/src/features/captain/reports/types/report";

interface MemberAttendanceSummaryProps {
  periodLabel: string;
  calendarWeeks: readonly CalendarMonthWeek[];
  summaries: readonly MemberMonthlyAttendanceSummary[];
}

export function MemberAttendanceSummary({
  periodLabel,
  calendarWeeks,
  summaries,
}: MemberAttendanceSummaryProps) {
  return (
    <Card className="border border-border bg-card py-0 ring-0">
      <CardHeader className="space-y-2 px-5 pt-5 pb-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Üye Katılım Özeti — {periodLabel}
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {calendarWeeks.length} takvim haftası · Alfabetik sıralama
          </span>
        </div>

        {/* Calendar week range legend (clarifies partial first/last weeks and >4 week months) */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          {calendarWeeks.map((week) => (
            <span
              key={week.shortLabel}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5"
            >
              <strong className="font-semibold text-foreground">
                {week.shortLabel}
              </strong>
              <span>{week.rangeLabel}</span>
              {week.isPartial && (
                <span className="text-[10px] text-muted-foreground/80">
                  (kısmi)
                </span>
              )}
            </span>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Desktop & tablet day-based table (alphabetical order — no durations, no rankings) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-border text-muted-foreground">
                <th className="px-5 py-3 font-medium">Üye</th>
                {calendarWeeks.map((week) => (
                  <th
                    key={week.shortLabel}
                    title={`${week.shortLabel}: ${week.rangeLabel}${week.isPartial ? " (kısmi hafta)" : ""}`}
                    className="px-3 py-3 text-center font-medium whitespace-nowrap"
                  >
                    {week.shortLabel}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium whitespace-nowrap">
                  Toplam Gün
                </th>
                <th className="px-5 py-3 text-right font-medium whitespace-nowrap">
                  İnceleme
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
                  {calendarWeeks.map((week, idx) => {
                    const count = item.weeklyAttendanceDays[idx] ?? 0;
                    return (
                      <td
                        key={week.shortLabel}
                        className="px-3 py-3 text-center tabular-nums"
                      >
                        {count > 0 ? (
                          <span className="font-medium text-foreground">
                            {count}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                    {item.totalAttendanceDays} gün
                  </td>
                  <td className="px-5 py-3 text-right">
                    {item.unresolvedSessions > 0 ? (
                      <span className="inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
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

        {/* Mobile stacked list — prevents horizontal overflow at 320px/375px */}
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

                <span className="shrink-0 text-xs font-semibold text-foreground tabular-nums">
                  {item.totalAttendanceDays} gün
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-2 text-[11px]">
                {calendarWeeks.map((week, idx) => {
                  const count = item.weeklyAttendanceDays[idx] ?? 0;
                  return (
                    <span
                      key={week.shortLabel}
                      className="inline-flex items-center gap-1 rounded border border-border bg-card px-1.5 py-0.5 tabular-nums"
                    >
                      <span className="text-muted-foreground">
                        {week.shortLabel}:
                      </span>
                      <span className="font-semibold text-foreground">
                        {count > 0 ? count : "—"}
                      </span>
                    </span>
                  );
                })}
                {item.unresolvedSessions > 0 && (
                  <span className="ml-auto inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {item.unresolvedSessions} çıkış eksik
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
