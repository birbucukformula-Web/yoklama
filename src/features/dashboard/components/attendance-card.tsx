import Link from "next/link";
import { Clock, QrCode } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type { WorkshopSessionInfo } from "@/src/features/workshop/types/workshop";

interface AttendanceCardProps {
  session: WorkshopSessionInfo;
}

export function AttendanceCard({ session }: AttendanceCardProps) {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Atölye Yoklaması
        </CardTitle>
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
