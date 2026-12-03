"use client";

import { QrCode, ShieldAlert } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QrStatusLabel } from "@/src/features/captain/qr/components/qr-status-label";
import type { WeeklyQrRecord } from "@/src/features/captain/qr/types/qr";

interface QrPreviewCardProps {
  qr: WeeklyQrRecord;
  previewRevision: number;
}

export function QrPreviewCard({ qr, previewRevision }: QrPreviewCardProps) {
  const isUnavailable = qr.status === "unavailable";
  const isExpired = qr.status === "expired";

  return (
    <Card className="h-full border border-border bg-card ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Haftalık QR Önizleme
        </CardTitle>
        <QrStatusLabel status={qr.status} />
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-4 pt-2 text-center">
        {/* Non-scannable visual QR placeholder — never encodes a real attendance token */}
        <div
          role="img"
          aria-label={`Haftalık QR önizleme yer tutucusu (${qr.weekRangeLabel}) — gerçek yoklama kodu değildir`}
          className={cn(
            "relative flex aspect-square w-full max-w-[240px] flex-col items-center justify-center rounded-xl border p-6",
            isUnavailable
              ? "border-dashed border-border bg-muted/40"
              : "border-border bg-background"
          )}
        >
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 size-5 rounded-tl-md border-t-2 border-l-2 border-primary"
          />
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 size-5 rounded-tr-md border-t-2 border-r-2 border-primary"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 size-5 rounded-bl-md border-b-2 border-l-2 border-primary"
          />
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 size-5 rounded-br-md border-r-2 border-b-2 border-primary"
          />

          {isUnavailable ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <ShieldAlert className="size-10" aria-hidden="true" />
              <span className="text-xs font-medium">
                Aktif QR Tanımlı Değil
              </span>
            </div>
          ) : (
            <div
              className={cn(
                "flex flex-col items-center gap-3",
                isExpired && "opacity-50"
              )}
            >
              <div className="flex size-28 items-center justify-center rounded-xl border border-border bg-card text-foreground">
                <QrCode className="size-20" aria-hidden="true" />
              </div>
              <span className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent-foreground uppercase">
                Geçici Önizleme
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <p className="font-mono text-xs font-medium text-foreground">
            {qr.placeholderCodeLabel}
            {previewRevision > 1 ? `-R${previewRevision}` : ""}
          </p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Bu görsel yalnızca arayüz yer tutucusudur ve taranabilir bir yoklama
            kodu içermez. Gerçek QR üretimi Phase 06 aşamasında eklenecektir.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
