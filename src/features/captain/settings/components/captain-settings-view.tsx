"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  Building2,
  Check,
  ChevronRight,
  Info,
  RotateCcw,
  SlidersHorizontal,
  UserCog,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { CaptainNotificationSection } from "@/src/features/captain/settings/components/captain-notification-section";
import { SystemSettingsSection } from "@/src/features/captain/settings/components/system-settings-section";
import { TeamPermissionsSection } from "@/src/features/captain/settings/components/team-permissions-section";
import { WorkshopInfoSection } from "@/src/features/captain/settings/components/workshop-info-section";
import {
  getCaptainCapabilities,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";
import {
  INITIAL_CAPTAIN_SETTINGS,
  isCaptainSettingsDirty,
  isNotificationsDirty,
  isSystemDirty,
  isWorkshopDirty,
  validateCaptainSettings,
} from "@/src/features/captain/settings/data/mock-captain-settings";
import type {
  CaptainSettingsSectionId,
  CaptainSettingsState,
  CaptainSettingsValidationErrors,
} from "@/src/features/captain/settings/types/captain-settings";

interface SettingsNavItem {
  readonly id: CaptainSettingsSectionId;
  readonly label: string;
  readonly icon: LucideIcon;
}

const SECTION_NAV_ITEMS: readonly SettingsNavItem[] = [
  { id: "workshop", label: "Atölye Bilgileri", icon: Building2 },
  { id: "system", label: "Sistem Ayarları", icon: SlidersHorizontal },
  { id: "notifications", label: "Bildirim Ayarları", icon: Bell },
  { id: "permissions", label: "Ekip Yetkileri", icon: Users },
];

export function CaptainSettingsView() {
  const { activeAccount } = useMemberAvatar();
  const viewer = resolveEffectiveCaptainViewer(activeAccount);
  const capabilities = getCaptainCapabilities(viewer);

  const [activeSection, setActiveSection] =
    useState<CaptainSettingsSectionId>("workshop");
  const [savedPreview, setSavedPreview] = useState<CaptainSettingsState>(
    INITIAL_CAPTAIN_SETTINGS
  );
  const [draft, setDraft] = useState<CaptainSettingsState>(
    INITIAL_CAPTAIN_SETTINGS
  );
  const [errors, setErrors] = useState<CaptainSettingsValidationErrors>({});
  const [statusFeedback, setStatusFeedback] = useState<{
    tone: "info" | "error";
    message: string;
  } | null>(null);

  const dirtyBySection: Record<CaptainSettingsSectionId, boolean> = {
    workshop: isWorkshopDirty(draft, savedPreview),
    system: isSystemDirty(draft, savedPreview),
    notifications: isNotificationsDirty(draft, savedPreview),
    permissions: false,
  };

  const hasUnsavedChanges = isCaptainSettingsDirty(draft, savedPreview);
  const differsFromInitial = isCaptainSettingsDirty(
    draft,
    INITIAL_CAPTAIN_SETTINGS
  );
  const isEditableSection = activeSection !== "permissions";

  if (!viewer || !capabilities.canEditSystemSettings) {
    return null;
  }

  function handleSavePreview() {
    const validationErrors = validateCaptainSettings(draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (
        validationErrors.workshopName ||
        validationErrors.locationLabel ||
        validationErrors.description
      ) {
        setActiveSection("workshop");
      } else if (validationErrors.defaultSessionTemplate) {
        setActiveSection("system");
      }
      setStatusFeedback({
        tone: "error",
        message:
          "Önizleme kaydedilemedi. Lütfen hatalı alanları kontrol edip tekrar dene.",
      });
      return;
    }

    const normalized: CaptainSettingsState = {
      workshop: {
        workshopName: draft.workshop.workshopName.trim(),
        locationLabel: draft.workshop.locationLabel.trim(),
        description: draft.workshop.description.trim(),
      },
      system: {
        ...draft.system,
        defaultSessionTemplate: draft.system.defaultSessionTemplate.trim(),
      },
      notifications: { ...draft.notifications },
    };

    setSavedPreview(normalized);
    setDraft(normalized);
    setErrors({});
    setStatusFeedback({
      tone: "info",
      message:
        "Geçici önizleme değerleri güncellendi. Bu değişiklikler yalnızca bu oturumdaki yerel arayüz durumunda tutulur; gerçek uygulama ayarları değiştirilmedi.",
    });
  }

  function handleCancelChanges() {
    setDraft(savedPreview);
    setErrors({});
    setStatusFeedback({
      tone: "info",
      message:
        "Kaydedilmemiş taslak değişiklikler iptal edildi ve son önizleme değerlerine dönüldü.",
    });
  }

  function handleResetToInitial() {
    setDraft(INITIAL_CAPTAIN_SETTINGS);
    setErrors({});
    setStatusFeedback({
      tone: "info",
      message:
        "Taslak alanları başlangıç örnek değerlerine sıfırlandı. Onaylamak için \"Önizlemeyi Kaydet\" düğmesine tıklayabilirsin.",
    });
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Kaptan Ayarları
          </h1>
          <p className="text-sm text-muted-foreground">
            Atölye bilgileri ve sistem yapılandırması.
          </p>
        </div>

        <Link
          href="/settings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 w-fit gap-2 px-3.5 text-xs font-medium"
          )}
        >
          <UserCog className="size-4" aria-hidden="true" />
          <span>Kişisel Profil &amp; Ayarlar</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        {/* Screen #16 category navigation card */}
        <Card className="border border-border bg-card py-0 ring-0 lg:sticky lg:top-20">
          <CardContent className="p-2">
            <nav aria-label="Kaptan ayarları bölümleri" className="space-y-1">
              {SECTION_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                const isSectionDirty = dirtyBySection[item.id];

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      setActiveSection(item.id);
                      setStatusFeedback(null);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      isActive
                        ? "bg-accent text-primary"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>

                    <span className="flex shrink-0 items-center gap-1.5">
                      {isSectionDirty && (
                        <span
                          className="inline-flex items-center rounded-full border border-primary/25 bg-card px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                          title="Kaydedilmemiş taslak değişiklikler var"
                        >
                          Taslak
                        </span>
                      )}
                      <ChevronRight
                        className={cn(
                          "size-4",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Active settings section panel */}
        <div className="min-w-0 space-y-5">
          {activeSection === "workshop" && (
            <WorkshopInfoSection
              value={draft.workshop}
              errors={errors}
              onChange={(nextWorkshop) => {
                setDraft((previous) => ({
                  ...previous,
                  workshop: nextWorkshop,
                }));
                setErrors({});
                setStatusFeedback(null);
              }}
            />
          )}

          {activeSection === "system" && (
            <SystemSettingsSection
              value={draft.system}
              errors={errors}
              onChange={(nextSystem) => {
                setDraft((previous) => ({
                  ...previous,
                  system: nextSystem,
                }));
                setErrors({});
                setStatusFeedback(null);
              }}
            />
          )}

          {activeSection === "notifications" && (
            <CaptainNotificationSection
              value={draft.notifications}
              onChange={(nextNotifications) => {
                setDraft((previous) => ({
                  ...previous,
                  notifications: nextNotifications,
                }));
                setStatusFeedback(null);
              }}
            />
          )}

          {activeSection === "permissions" && <TeamPermissionsSection />}

          {isEditableSection && (
            <Card className="border border-border bg-card py-0 ring-0">
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        hasUnsavedChanges
                          ? "bg-primary"
                          : "bg-emerald-600 dark:bg-emerald-400"
                      )}
                    />
                    <span className="font-medium text-foreground">
                      {hasUnsavedChanges
                        ? "Kaydedilmemiş taslak değişiklikler var"
                        : "Önizleme değerleri kaydedildi (geçici)"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <Button
                      type="button"
                      size="sm"
                      disabled={!hasUnsavedChanges}
                      onClick={handleSavePreview}
                      className="w-full gap-1.5 sm:w-auto"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      <span>Önizlemeyi Kaydet</span>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!hasUnsavedChanges}
                      onClick={handleCancelChanges}
                      className="w-full sm:w-auto"
                    >
                      İptal Et
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!differsFromInitial}
                      onClick={handleResetToInitial}
                      className="w-full gap-1.5 sm:w-auto"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      <span>Varsayılana Sıfırla</span>
                    </Button>
                  </div>
                </div>

                {statusFeedback && (
                  <div
                    role={statusFeedback.tone === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={cn(
                      "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs",
                      statusFeedback.tone === "error"
                        ? "border-primary/35 bg-accent text-accent-foreground"
                        : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    {statusFeedback.tone === "error" ? (
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Info
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span>{statusFeedback.message}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Not: Kaptan ayarları yalnızca geçici frontend önizlemesidir; tarayıcı
        depolamasına veya sunucuya kaydedilmez. Gerçek QR döngüsü, konum
        doğrulama, coin hesaplama ve raporlama politikaları backend aşamalarında
        yapılandırılacaktır.
      </p>
    </div>
  );
}
