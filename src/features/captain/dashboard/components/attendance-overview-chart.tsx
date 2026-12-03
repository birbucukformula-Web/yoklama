import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CaptainAttendanceBarPoint } from "@/src/features/captain/dashboard/types/captain-dashboard";

interface AttendanceOverviewChartProps {
  series: CaptainAttendanceBarPoint[];
}

export function AttendanceOverviewChart({
  series,
}: AttendanceOverviewChartProps) {
  const maxAttendees = Math.max(
    ...series.map((point) => point.attendeeCount),
    1
  );

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <BarChart3 className="size-4 text-primary" aria-hidden="true" />
          <span>Oturum Katılım Özeti</span>
        </CardTitle>
        <Link
          href="/captain/reports"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-opacity hover:opacity-80"
        >
          <span>Raporlar</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-3 pt-2">
        <div
          role="img"
          aria-label="Son atölye oturumlarına göre toplam katılım grafiği"
          className="grid h-44 grid-cols-8 items-end gap-2 rounded-xl border border-border bg-background px-3 pt-6 pb-3 sm:gap-3 sm:px-4"
        >
          {series.map((point) => {
            const heightPercent = Math.max(
              14,
              Math.round((point.attendeeCount / maxAttendees) * 100)
            );

            return (
              <div
                key={point.id}
                title={`${point.label} — ${point.sessionTitle}: ${point.attendeeCount} katılım`}
                className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5"
              >
                <span
                  className={cn(
                    "text-[11px] font-semibold tabular-nums",
                    point.isCurrent
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  {point.attendeeCount}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={cn(
                      "w-full rounded-t-md transition-colors",
                      point.isCurrent
                        ? "bg-primary"
                        : "bg-primary/35 dark:bg-primary/45"
                    )}
                  />
                </div>
                <span className="max-w-full truncate text-[10px] font-medium text-muted-foreground sm:text-[11px]">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground">
          Ekip geneli oturum katılım sayıları gösterilmektedir (örnek veriler).
        </p>
      </CardContent>
    </Card>
  );
}
