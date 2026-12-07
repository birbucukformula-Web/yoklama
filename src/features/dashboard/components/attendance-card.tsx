import Link from "next/link";
import { Clock, QrCode } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PersonalAttendanceSummary } from "@/src/features/avatar/providers/member-avatar-provider";
import { ATTENDANCE_NON_EVALUATIVE_NOTE } from "@/src/features/organization/utils/access-scope";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { WorkshopSessionInfo } from "@/src/features/workshop/types/workshop";

interface AttendanceCardProps {
  session: WorkshopSessionInfo;
  isCheckedIn?: boolean;
  personalSummary?: PersonalAttendanceSummary;
}

export function AttendanceCard({
  session,
  isCheckedIn = false,
  personalSummary,
}: AttendanceCardProps) {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold text-foreground">
            Atölye Yoklaması
          </CardTitle>

          {session.status === "active" && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                isCheckedIn
                  ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
                  : "border-border bg-muted text-muted-foreground"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  isCheckedIn
                    ? "bg-emerald-600 dark:bg-emerald-400"
                    : "bg-muted-foreground"
                )}
              />
              <span>{isCheckedIn ? "Atölyedesin" : "Giriş Yapılmadı"}</span>
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <WorkshopStatusBadge status={session.status} />
            {session.timeRange && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {session.timeRange}
              </span>
            )}
          </div>

          <p className="text-sm text-muted-foreground">{session.summary}</p>

          {personalSummary && (
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">
                Kişisel özetin:{" "}
                <span className="font-medium text-foreground">
                  {personalSummary.attendanceDayCount} katılım günü
                </span>
                {personalSummary.unresolvedSessions > 0 && (
                  <span>
                    {" "}
                    · {personalSummary.unresolvedSessions} inceleme bekleyen
                    kayıt
                  </span>
                )}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {ATTENDANCE_NON_EVALUATIVE_NOTE}
              </p>
            </div>
          )}

          <div className="pt-1">
            <Link
              href="/attendance/scan"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 w-full gap-2 px-5 text-sm font-medium sm:w-auto"
              )}
            >
              <QrCode className="size-4" aria-hidden="true" />
              <span>QR Kodu Tara</span>
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden size-20 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground sm:flex"
        >
          <QrCode className="size-10" />
        </div>
      </CardContent>
    </Card>
  );
}
