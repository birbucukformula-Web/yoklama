import Link from "next/link";
import { Building2, Clock, Users } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { WorkshopSessionInfo } from "@/src/features/workshop/types/workshop";

interface CaptainWorkshopStatusProps {
  session: WorkshopSessionInfo;
  activeMembersCount: number;
  todayCompletedCount: number;
}

export function CaptainWorkshopStatus({
  session,
  activeMembersCount,
  todayCompletedCount,
}: CaptainWorkshopStatusProps) {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Building2 className="size-4 text-primary" aria-hidden="true" />
          <span>Atölye Durumu</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <WorkshopStatusBadge status={session.status} />
            {session.timeRange && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {session.timeRange}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {session.title}
            </p>
            <p className="text-xs text-muted-foreground">{session.summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-border bg-background p-2.5">
              <p className="text-[11px] text-muted-foreground">
                Atölyede Görünen
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-base font-bold text-foreground tabular-nums">
                <Users className="size-3.5 text-primary" aria-hidden="true" />
                <span>{activeMembersCount} görünür üye</span>
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-2.5">
              <p className="text-[11px] text-muted-foreground">
                Bugün Tamamlanan
              </p>
              <p className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                {todayCompletedCount}
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/workshop"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-full text-xs font-medium"
          )}
        >
          Canlı Atölyeyi Görüntüle
        </Link>
      </CardContent>
    </Card>
  );
}
