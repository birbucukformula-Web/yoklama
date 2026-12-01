"use client";

import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function AttendanceProcessing() {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardContent
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center"
      >
        <div className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
          <Loader2 className="size-8 animate-spin" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            QR Kodu Doğrulanıyor...
          </h2>
          <p className="max-w-xs text-sm text-muted-foreground">
            Lütfen bekle, atölye yoklama işlemin kontrol ediliyor.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
