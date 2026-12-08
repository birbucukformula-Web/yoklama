"use client";

import { useState } from "react";
import { Calendar, QrCode } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { QrManagementActions } from "@/src/features/captain/qr/components/qr-management-actions";
import { QrPreviewCard } from "@/src/features/captain/qr/components/qr-preview-card";
import { QrValidityCard } from "@/src/features/captain/qr/components/qr-validity-card";
import {
  INITIAL_WEEKLY_QR_SESSIONS,
  MOCK_WEEKLY_QR_BY_STATE,
} from "@/src/features/captain/qr/data/mock-qr";
import type {
  WeeklyQrSessionItem,
  WeeklyQrStatus,
} from "@/src/features/captain/qr/types/qr";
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
  const [sessions, setSessions] = useState<WeeklyQrSessionItem[]>(
    INITIAL_WEEKLY_QR_SESSIONS
  );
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

  function handleToggleSessionQr(sessionId: string) {
    setSessions((previous) =>
      previous.map((session) =>
        session.id === sessionId
          ? { ...session, qrEnabled: !session.qrEnabled }
          : session
      )
    );
    setActionNotice(
      "Oturum QR durumu yalnızca geçici arayüz önizlemesi olarak güncellendi; gerçek atölye oturumu veya yoklama kayıtları değişmedi."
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
            Haftalık atölye QR önizlemesi, geçerlilik bilgileri ve aktif/pasif
            durum yönetimi.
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

      {/* Weekly scheduled sessions matching Screen #12 active/passive toggle rows */}
      <Card className="border border-border bg-card ring-0">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-foreground">
            Haftalık Atölye Oturumları
          </CardTitle>
        </CardHeader>

        <CardContent className="divide-y divide-border pt-1">
          {sessions.map((session) => {
            const labelId = `qr-session-label-${session.id}`;

            return (
              <div
                key={session.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground">
                    <QrCode className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p
                      id={labelId}
                      className="truncate text-sm font-medium text-foreground"
                    >
                      {session.dateLabel} · {session.timeRange}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session.title}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  disabled={!canManageGlobalQr}
                  aria-checked={session.qrEnabled}
                  aria-labelledby={labelId}
                  onClick={() => handleToggleSessionQr(session.id)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
                    session.qrEnabled
                      ? "border-primary bg-primary"
                      : "border-border bg-muted"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none block size-4 rounded-full bg-white shadow-xs transition-transform",
                      session.qrEnabled ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </button>
              </div>
            );
          })}
        </CardContent>
      </Card>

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
