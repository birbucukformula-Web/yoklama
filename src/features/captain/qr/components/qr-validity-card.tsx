import { Calendar, Clock, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { QrStatusLabel } from "@/src/features/captain/qr/components/qr-status-label";
import {
  formatQrTimestamp,
  formatRemainingQrValidity,
} from "@/src/features/captain/qr/data/mock-qr";
import type { WeeklyQrRecord } from "@/src/features/captain/qr/types/qr";

interface QrValidityCardProps {
  qr: WeeklyQrRecord;
}

export function QrValidityCard({ qr }: QrValidityCardProps) {
  const validFromLabel = formatQrTimestamp(qr.validFrom);
  const expiresAtLabel = formatQrTimestamp(qr.expiresAt);
  const remainingLabel = formatRemainingQrValidity(qr.expiresAt, qr.status);

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Calendar className="size-4 text-primary" aria-hidden="true" />
          <span>Geçerlilik Bilgileri</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-[11px] font-medium text-muted-foreground">
              QR Durumu
            </p>
            <div className="mt-1.5">
              <QrStatusLabel status={qr.status} />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-[11px] font-medium text-muted-foreground">
              Kalan Geçerlilik
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Clock className="size-3.5 text-primary" aria-hidden="true" />
              <span>{remainingLabel}</span>
            </p>
          </div>

          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-[11px] font-medium text-muted-foreground">
              Başlangıç Tarihi
            </p>
            <p className="mt-1 text-xs font-semibold text-foreground">
              {validFromLabel}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-[11px] font-medium text-muted-foreground">
              Bitiş Tarihi
            </p>
            <p className="mt-1 text-xs font-semibold text-foreground">
              {expiresAtLabel}
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Haftalık QR Döngüsü</p>
            <p>
              Atölye içinde fiziksel olarak sergilenen yoklama QR kodu haftalık
              olarak yenilenir. Yetkili kaptanlar gerektiğinde kodu manuel
              olarak yenileyebilir; otomatik rotasyon zamanı, token formatı ve
              konum doğrulama kuralları Phase 06 aşamasında netleştirilecektir.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
