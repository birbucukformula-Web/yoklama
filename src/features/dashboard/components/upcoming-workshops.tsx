import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { UpcomingWorkshopActivity } from "@/src/features/workshop/types/workshop";

interface UpcomingWorkshopsProps {
  activities: UpcomingWorkshopActivity[];
}

export function UpcomingWorkshops({ activities }: UpcomingWorkshopsProps) {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Yaklaşan Atölye Çalışmaları
        </CardTitle>
        <Link
          href="/workshop"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-opacity hover:opacity-80"
        >
          <span>Atölyeye Git</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="divide-y divide-border pt-1">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                <Calendar className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {activity.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {activity.dateLabel} · {activity.timeRange}
                </p>
              </div>
            </div>

            <WorkshopStatusBadge
              status={activity.status}
              compact
              className="w-fit shrink-0"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
