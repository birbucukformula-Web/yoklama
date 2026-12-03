"use client";

import { Clock, SlidersHorizontal } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { DEFERRED_SYSTEM_POLICIES } from "@/src/features/captain/settings/data/mock-captain-settings";
import type {
  CaptainSettingsValidationErrors,
  CaptainSystemPreviewSettings,
} from "@/src/features/captain/settings/types/captain-settings";

interface SystemSettingsSectionProps {
  value: CaptainSystemPreviewSettings;
  errors: CaptainSettingsValidationErrors;
  onChange: (next: CaptainSystemPreviewSettings) => void;
}

export function SystemSettingsSection({
  value,
  errors,
  onChange,
}: SystemSettingsSectionProps) {
  return (
    <div className="space-y-5">
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
            <SlidersHorizontal
              className="size-4 text-primary"
              aria-hidden="true"
            />
            <span>Sistem Ayarları</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <p className="text-xs text-muted-foreground">
            Kaptan panelindeki yoklama ve QR arayüz tercihlerini geçici olarak
            önizle. Gerçek QR döngüsü, yoklama doğrulaması, coin hesaplamaları ve
            rapor politikaları bu ekrandan değiştirilmez.
          </p>

          <div className="space-y-1.5">
            <Label
              htmlFor="captain-session-template"
              className="text-xs font-medium"
            >
              Varsayılan Oturum Başlığı Önizlemesi
            </Label>
            <Input
              id="captain-session-template"
              type="text"
              value={value.defaultSessionTemplate}
              aria-invalid={Boolean(errors.defaultSessionTemplate)}
              aria-describedby={
                errors.defaultSessionTemplate
                  ? "captain-session-template-error"
                  : undefined
              }
              onChange={(event) =>
                onChange({
                  ...value,
                  defaultSessionTemplate: event.target.value,
                })
              }
              maxLength={60}
              className="h-9 bg-background"
            />
            {errors.defaultSessionTemplate && (
              <p
                id="captain-session-template-error"
                role="alert"
                className="text-xs font-medium text-primary"
              >
                {errors.defaultSessionTemplate}
              </p>
            )}
          </div>

          <Separator />

          <div className="divide-y divide-border">
            <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p
                  id="sys-qr-confirm-label"
                  className="text-sm font-medium text-foreground"
                >
                  Manuel QR Yenileme Onay Adımı
                </p>
                <p
                  id="sys-qr-confirm-desc"
                  className="text-xs text-muted-foreground"
                >
                  Yetkili kaptan manuel QR yenileme başlatırken onay adımı
                  göster (geçici önizleme tercihi).
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={value.requireManualQrConfirmation}
                aria-labelledby="sys-qr-confirm-label"
                aria-describedby="sys-qr-confirm-desc"
                onClick={() =>
                  onChange({
                    ...value,
                    requireManualQrConfirmation:
                      !value.requireManualQrConfirmation,
                  })
                }
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  value.requireManualQrConfirmation
                    ? "border-primary bg-primary"
                    : "border-border bg-muted"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
                    value.requireManualQrConfirmation
                      ? "translate-x-5"
                      : "translate-x-1"
                  )}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p
                  id="sys-unresolved-label"
                  className="text-sm font-medium text-foreground"
                >
                  Eksik Çıkış Kayıtlarını Öne Çıkar
                </p>
                <p
                  id="sys-unresolved-desc"
                  className="text-xs text-muted-foreground"
                >
                  Yoklama ve rapor ekranlarında çıkış taraması eksik kayıtları
                  ayrıca vurgula (geçici önizleme tercihi).
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={value.highlightUnresolvedSessions}
                aria-labelledby="sys-unresolved-label"
                aria-describedby="sys-unresolved-desc"
                onClick={() =>
                  onChange({
                    ...value,
                    highlightUnresolvedSessions:
                      !value.highlightUnresolvedSessions,
                  })
                }
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  value.highlightUnresolvedSessions
                    ? "border-primary bg-primary"
                    : "border-border bg-muted"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
                    value.highlightUnresolvedSessions
                      ? "translate-x-5"
                      : "translate-x-1"
                  )}
                />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border bg-card ring-0">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            <span>Kesinleşmemiş Sistem Politikaları</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Aşağıdaki iş kuralları henüz kesinleştirilmemiştir. Onay olmadan
            kalıcı varsayılan değer atanmamıştır; ilgili politikalar sonraki
            aşamalarda yapılandırılacaktır.
          </p>

          <div className="divide-y divide-border rounded-xl border border-border bg-background">
            {DEFERRED_SYSTEM_POLICIES.map((policy) => (
              <div
                key={policy.id}
                className="flex flex-col gap-1.5 p-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    {policy.category} — {policy.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{policy.note}</p>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  Henüz belirlenmedi
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
