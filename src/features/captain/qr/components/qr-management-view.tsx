"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { QrManagementActions } from "@/src/features/captain/qr/components/qr-management-actions";
import { QrPreviewCard } from "@/src/features/captain/qr/components/qr-preview-card";
import { QrValidityCard } from "@/src/features/captain/qr/components/qr-validity-card";
import { MOCK_WEEKLY_QR_BY_STATE } from "@/src/features/captain/qr/data/mock-qr";
import type { WeeklyQrStatus } from "@/src/features/captain/qr/types/qr";
import {
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";

const DEV_STATE_OPTIONS: { value: WeeklyQrStatus; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "expired", label: "Süresi Doldu" },
  { value: "unavailable", label: "Kullanılamıyor" },
];

export function QrManagementView() {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const { canManageGlobalQr } = getCaptainCapabilities(viewer);

  const [qrState, setQrState] = useState<WeeklyQrStatus>("active");
  const [previewRevision, setPreviewRevision] = useState(1);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const currentQr = MOCK_WEEKLY_QR_BY_STATE[qrState];

  if (!viewer || !canManageGlobalQr) {
    return null;
  }

  function handleRenewPreview() {
    if (!canManageGlobalQr) return;
    setPreviewRevision((previous) => previous + 1);
    setActionNotice(
      "Önizleme modu: gerçek QR token'ı üretilmedi ve mevcut yoklama oturumları etkilenmedi. Gerçek QR yenileme, token geçersiz kılma ve denetim kaydı Phase 06 aşamasında eklenecektir."
    );
  }

  function handleDownloadPlaceholder() {
    setActionNotice(
      "İndirme önizlemesi: kullanılabilir bir atölye QR dosyası henüz üretilmiyor. İndirilebilir QR çıktısı Phase 06 aşamasında eklenecektir."
    );
  }

  function handlePrintPlaceholder() {
    setActionNotice(
      "Yazdırma önizlemesi: fiziksel atölye baskı düzeni ve gerçek QR çıktısı Phase 06 aşamasında eklenecektir."
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Haftalık QR Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground">
            Haftalık atölye QR önizlemesi, geçerlilik bilgileri ve yenileme
            işlemleri.
          </p>
        </div>

        <div className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground">
          <Calendar className="size-4 text-primary" aria-hidden="true" />
          <span>{currentQr.weekRangeLabel}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
        <QrPreviewCard qr={currentQr} previewRevision={previewRevision} />

        <div className="space-y-6">
          <QrValidityCard qr={currentQr} />
          <QrManagementActions
            canRenewGlobalQr={canManageGlobalQr}
            actionNotice={actionNotice}
            onRenewPreview={handleRenewPreview}
            onDownloadPlaceholder={handleDownloadPlaceholder}
            onPrintPlaceholder={handlePrintPlaceholder}
          />
        </div>
      </div>

      {IS_DEMO_MODE && (
        <div
          aria-label="Demo QR durum önizlemesi"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-xs"
        >
          <span className="font-medium text-muted-foreground">
            Demo Önizleme — Haftalık QR Durumu:
          </span>
          <div className="flex flex-wrap gap-2">
            {DEV_STATE_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={qrState === option.value ? "secondary" : "outline"}
                onClick={() => {
                  setQrState(option.value);
                  setActionNotice(null);
                }}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
