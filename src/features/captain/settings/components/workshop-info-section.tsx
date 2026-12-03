"use client";

import { Building2, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  CaptainSettingsValidationErrors,
  CaptainWorkshopSettings,
} from "@/src/features/captain/settings/types/captain-settings";

interface WorkshopInfoSectionProps {
  value: CaptainWorkshopSettings;
  errors: CaptainSettingsValidationErrors;
  onChange: (next: CaptainWorkshopSettings) => void;
}

export function WorkshopInfoSection({
  value,
  errors,
  onChange,
}: WorkshopInfoSectionProps) {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Building2 className="size-4 text-primary" aria-hidden="true" />
          <span>Atölye Bilgileri</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <p className="text-xs text-muted-foreground">
          Ekip atölyesine ait temel görünür bilgileri önizle. Bu alanlar geçici
          arayüz taslağıdır ve gerçek sistem ayarlarını değiştirmez.
        </p>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="captain-workshop-name" className="text-xs font-medium">
              Atölye Adı
            </Label>
            <Input
              id="captain-workshop-name"
              type="text"
              value={value.workshopName}
              aria-invalid={Boolean(errors.workshopName)}
              aria-describedby={
                errors.workshopName ? "captain-workshop-name-error" : undefined
              }
              onChange={(event) =>
                onChange({ ...value, workshopName: event.target.value })
              }
              maxLength={60}
              className="h-9 bg-background"
            />
            {errors.workshopName && (
              <p
                id="captain-workshop-name-error"
                role="alert"
                className="text-xs font-medium text-primary"
              >
                {errors.workshopName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="captain-workshop-location"
              className="text-xs font-medium"
            >
              Konum / Bina Bilgisi
            </Label>
            <Input
              id="captain-workshop-location"
              type="text"
              value={value.locationLabel}
              aria-invalid={Boolean(errors.locationLabel)}
              aria-describedby={
                errors.locationLabel
                  ? "captain-workshop-location-error"
                  : undefined
              }
              onChange={(event) =>
                onChange({ ...value, locationLabel: event.target.value })
              }
              maxLength={80}
              className="h-9 bg-background"
            />
            {errors.locationLabel && (
              <p
                id="captain-workshop-location-error"
                role="alert"
                className="text-xs font-medium text-primary"
              >
                {errors.locationLabel}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="captain-workshop-description"
                className="text-xs font-medium"
              >
                Kısa Açıklama
              </Label>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {value.description.trim().length} / 160
              </span>
            </div>
            <textarea
              id="captain-workshop-description"
              rows={3}
              value={value.description}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? "captain-workshop-description-error"
                  : undefined
              }
              onChange={(event) =>
                onChange({ ...value, description: event.target.value })
              }
              maxLength={180}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            {errors.description && (
              <p
                id="captain-workshop-description-error"
                role="alert"
                className="text-xs font-medium text-primary"
              >
                {errors.description}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-3.5">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">
                  Konum Doğrulama Koordinatları &amp; Yarıçapı
                </span>
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  Henüz belirlenmedi
                </span>
              </div>
              <p className="text-muted-foreground">
                Konum doğrulaması yalnızca QR giriş/çıkış işlemleri sırasında
                çalışır; sürekli konum takibi veya zorunlu Wi-Fi bağlantısı
                bulunmaz. Kesin koordinatlar ve yarıçap sonraki aşamalarda
                tanımlanacaktır.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
