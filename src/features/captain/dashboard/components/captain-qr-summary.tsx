import Link from "next/link";
import { Calendar, QrCode } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CaptainWeeklyQrSummary } from "@/src/features/captain/dashboard/types/captain-dashboard";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";

interface CaptainQrSummaryProps {
  qrSummary: CaptainWeeklyQrSummary;
}

export function CaptainQrSummary({ qrSummary }: CaptainQrSummaryProps) {
  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <QrCode className="size-4 text-primary" aria-hidden="true" />
          <span>Haftalık QR Durumu</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar className="size-3.5" aria-hidden="true" />
              {qrSummary.weekRangeLabel}
            </span>
            <WorkshopStatusBadge status={qrSummary.workshopStatus} compact />
          </div>

          <div className="rounded-lg border border-border bg-background p-3 text-xs">
            <p className="font-medium text-foreground">
              {qrSummary.currentSessionTitle}
            </p>
            {qrSummary.currentSessionTimeRange && (
              <p className="mt-0.5 text-muted-foreground">
                {qrSummary.currentSessionTimeRange}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <span className="text-muted-foreground">Aktif / Planlı QR</span>
            <span className="font-semibold text-foreground">
              {qrSummary.activeQrCount} / {qrSummary.plannedSessionCount}
            </span>
          </div>
        </div>

        <Link
          href="/captain/qr"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-9 w-full gap-2 text-xs font-medium"
          )}
        >
          <QrCode className="size-3.5" aria-hidden="true" />
          <span>Haftalık QR Yönetimi</span>
        </Link>
      </CardContent>
    </Card>
  );
}
