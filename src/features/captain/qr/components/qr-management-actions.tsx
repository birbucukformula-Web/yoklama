"use client";

import { Download, Info, Printer, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QrManagementActionsProps {
  canRenewGlobalQr: boolean;
  actionNotice: string | null;
  onRenewPreview: () => void;
  onDownloadPlaceholder: () => void;
  onPrintPlaceholder: () => void;
}

export function QrManagementActions({
  canRenewGlobalQr,
  actionNotice,
  onRenewPreview,
  onDownloadPlaceholder,
  onPrintPlaceholder,
}: QrManagementActionsProps) {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          QR İşlemleri
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          {canRenewGlobalQr && (
            <Button
              type="button"
              onClick={onRenewPreview}
              className="h-10 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>QR Kodunu Yenile</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={onDownloadPlaceholder}
            className="h-10 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
          >
            <Download className="size-4" aria-hidden="true" />
            <span>İndir</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onPrintPlaceholder}
            className="h-10 w-full gap-2 px-4 text-xs font-medium sm:w-auto"
          >
            <Printer className="size-4" aria-hidden="true" />
            <span>Yazdır</span>
          </Button>
        </div>

        {!canRenewGlobalQr && (
          <p className="text-xs text-muted-foreground">
            Not: Tüm ekip için tek ortak atölye QR kodu kullanılır. Genel QR
            yenileme işlemi demo politikasında yalnızca Takım Kaptanı yetkisine
            tanımlıdır.
          </p>
        )}

        {actionNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-muted-foreground"
          >
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{actionNotice}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
