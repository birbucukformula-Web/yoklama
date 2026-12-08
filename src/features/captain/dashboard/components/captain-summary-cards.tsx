import Link from "next/link";
import { Calendar, UserCheck, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CaptainDashboardSummary } from "@/src/features/captain/dashboard/types/captain-dashboard";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { WorkshopStatus } from "@/src/features/workshop/types/workshop";

interface CaptainSummaryCardsProps {
  summary: CaptainDashboardSummary;
  workshopStatus: WorkshopStatus;
  canViewDetailedAttendance?: boolean;
}

export function CaptainSummaryCards({
  summary,
  workshopStatus,
  canViewDetailedAttendance = false,
}: CaptainSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Link
        href="/captain/members"
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Card className="h-full border border-border bg-card py-0 transition-colors hover:border-primary/40 ring-0">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Users className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Toplam Üye
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {summary.totalMembers}
                </span>
                <span className="text-xs text-muted-foreground">
                  kayıtlı üye
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      <Link
        href={canViewDetailedAttendance ? "/captain/attendance" : "/captain/reports"}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Card className="h-full border border-border bg-card py-0 transition-colors hover:border-primary/40 ring-0">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <UserCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Atölyede görünen üyeler
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  data-captain-visible-count={summary.activeMembers}
                  className="text-2xl font-bold tracking-tight text-foreground tabular-nums"
                >
                  {summary.activeMembers}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  görünür üye
                </span>
                <WorkshopStatusBadge status={workshopStatus} compact />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      <Link
        href="/captain/reports"
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-span-2 lg:col-span-1"
      >
        <Card className="h-full border border-border bg-card py-0 transition-colors hover:border-primary/40 ring-0">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Calendar className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Bu Hafta
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {summary.weeklyWorkshops}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  Atölye · Bugün {summary.todayCompletedSessions} tamamlanan
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
