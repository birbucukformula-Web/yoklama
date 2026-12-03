import { CalendarCheck, Clock, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { MonthlyAttendanceReport } from "@/src/features/captain/reports/types/report";
import { formatTotalDuration } from "@/src/features/captain/reports/utils/report-calculations";

interface ReportSummaryCardsProps {
  report: MonthlyAttendanceReport;
}

export function ReportSummaryCards({ report }: ReportSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="h-full border border-border bg-card py-0 ring-0">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <CalendarCheck className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Tamamlanan Oturum
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {report.totalCompletedSessions}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full border border-border bg-card py-0 ring-0">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Users className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Katılan Üye
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {report.participatingMemberCount}
              </span>
              <span className="text-xs text-muted-foreground">
                / {report.totalMembers} kayıtlı üye
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full border border-border bg-card py-0 ring-0 sm:col-span-2 lg:col-span-1">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Clock className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Toplam Katılım Süresi
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatTotalDuration(report.totalCompletedDurationMinutes)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
