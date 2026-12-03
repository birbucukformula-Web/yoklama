import type {
  CaptainNotificationOption,
  CaptainSettingsState,
  CaptainSettingsValidationErrors,
  DeferredPolicyItem,
} from "@/src/features/captain/settings/types/captain-settings";

/**
 * Temporary frontend preview values for Captain Settings (Phase 03.22).
 * These values are held solely in local React state (never persisted to localStorage
 * or any backend) and do not finalize deferred business rules.
 */
export const INITIAL_CAPTAIN_SETTINGS: CaptainSettingsState = {
  workshop: {
    workshopName: "Merkez Atölye",
    locationLabel: "Mühendislik Binası — Ekip Çalışma Alanı",
    description:
      "Haftalık atölye oturumları, ekip koordinasyonu ve ortak üretim alanı.",
  },
  system: {
    defaultSessionTemplate: "Haftalık Atölye Çalışması",
    requireManualQrConfirmation: true,
    highlightUnresolvedSessions: true,
  },
  notifications: {
    missingCheckoutAlert: true,
    weeklyQrRenewalAlert: true,
    monthlyReportReadyAlert: true,
    newMemberAccountAlert: false,
  },
};

export const CAPTAIN_NOTIFICATION_OPTIONS: readonly CaptainNotificationOption[] =
  Object.freeze([
    {
      key: "missingCheckoutAlert",
      title: "Eksik Çıkış Kaydı Bildirimi",
      description:
        "Çıkış taraması eksik olan yoklama kayıtları oluştuğunda kaptanlara özet uyarı göster (hatırlatma zamanlaması henüz belirlenmedi).",
    },
    {
      key: "weeklyQrRenewalAlert",
      title: "Haftalık QR Yenileme Bilgilendirmesi",
      description:
        "Haftalık QR kodu yenilendiğinde veya yetkili bir kaptan manuel yenileme yaptığında kaptan ekibini bilgilendir.",
    },
    {
      key: "monthlyReportReadyAlert",
      title: "Aylık Rapor Hazır Bildirimi",
      description:
        "Aylık katılım raporu önizlemesi veya arşivi hazır olduğunda kaptan bildirimi gönder (e-posta alıcıları henüz belirlenmedi).",
    },
    {
      key: "newMemberAccountAlert",
      title: "Yeni Davetli Üye Bildirimi",
      description:
        "Sisteme yeni davetli üye hesabı eklendiğinde diğer kaptanlara bildirim ilet.",
    },
  ]);

/**
 * Business rules explicitly deferred until stakeholder sign-off / backend phases.
 * Displayed transparently as unconfigured rather than silently hardcoded.
 */
export const DEFERRED_SYSTEM_POLICIES: readonly DeferredPolicyItem[] =
  Object.freeze([
    {
      id: "qr-rotation-schedule",
      category: "Haftalık QR",
      label: "Otomatik haftalık QR yenileme gün ve saati",
      note: "Haftalık döngü onaylıdır; kesin gün ve saat henüz belirlenmedi.",
    },
    {
      id: "location-radius-coords",
      category: "Konum Doğrulama",
      label: "Atölye koordinatları ve doğrulama yarıçapı",
      note: "Yalnızca yoklama anında kontrol edilir (sürekli takip ve zorunlu Wi-Fi yoktur); kesin koordinat ve yarıçap henüz belirlenmedi.",
    },
    {
      id: "coin-earning-rate",
      category: "Coin Ekonomisi",
      label: "Zaman bazlı coin kazanım oranı",
      note: "Yalnızca kozmetik harcamalar için zaman bazlı kazanım onaylıdır; dakika/saat başı oran henüz belirlenmedi.",
    },
    {
      id: "checkout-timeout-policy",
      category: "Yoklama Kuralları",
      label: "Unutulan çıkış hatırlatma zamanı ve maksimum oturum süresi",
      note: "Kesin hatırlatma eşiği ve üst süre sınırı henüz belirlenmedi.",
    },
    {
      id: "monthly-report-schedule",
      category: "Aylık Raporlama",
      label: "Otomatik aylık rapor takvimi ve e-posta alıcıları",
      note: "PDF arşiv yaklaşımı onaylıdır; otomatik üretim zamanı ve alıcı listesi henüz belirlenmedi.",
    },
    {
      id: "retention-regeneration",
      category: "Veri Saklama",
      label: "Yoklama / arşiv saklama süresi ve rapor yeniden üretim politikası",
      note: "Veri saklama süresi ve arşiv yeniden üretim kuralları henüz belirlenmedi.",
    },
  ]);

export function validateCaptainSettings(
  draft: CaptainSettingsState
): CaptainSettingsValidationErrors {
  const errors: CaptainSettingsValidationErrors = {};

  const trimmedWorkshopName = draft.workshop.workshopName.trim();
  if (trimmedWorkshopName.length < 3) {
    errors.workshopName = "Atölye adı en az 3 karakter olmalıdır.";
  } else if (trimmedWorkshopName.length > 60) {
    errors.workshopName = "Atölye adı en fazla 60 karakter olabilir.";
  }

  const trimmedLocation = draft.workshop.locationLabel.trim();
  if (trimmedLocation.length < 3) {
    errors.locationLabel = "Konum bilgisi en az 3 karakter olmalıdır.";
  } else if (trimmedLocation.length > 80) {
    errors.locationLabel = "Konum bilgisi en fazla 80 karakter olabilir.";
  }

  const trimmedDescription = draft.workshop.description.trim();
  if (trimmedDescription.length > 160) {
    errors.description = "Açıklama en fazla 160 karakter olabilir.";
  }

  const trimmedTemplate = draft.system.defaultSessionTemplate.trim();
  if (trimmedTemplate.length < 3) {
    errors.defaultSessionTemplate =
      "Oturum adı şablonu en az 3 karakter olmalıdır.";
  } else if (trimmedTemplate.length > 60) {
    errors.defaultSessionTemplate =
      "Oturum adı şablonu en fazla 60 karakter olabilir.";
  }

  return errors;
}

export function isWorkshopDirty(
  draft: CaptainSettingsState,
  saved: CaptainSettingsState
): boolean {
  return (
    draft.workshop.workshopName !== saved.workshop.workshopName ||
    draft.workshop.locationLabel !== saved.workshop.locationLabel ||
    draft.workshop.description !== saved.workshop.description
  );
}

export function isSystemDirty(
  draft: CaptainSettingsState,
  saved: CaptainSettingsState
): boolean {
  return (
    draft.system.defaultSessionTemplate !==
      saved.system.defaultSessionTemplate ||
    draft.system.requireManualQrConfirmation !==
      saved.system.requireManualQrConfirmation ||
    draft.system.highlightUnresolvedSessions !==
      saved.system.highlightUnresolvedSessions
  );
}

export function isNotificationsDirty(
  draft: CaptainSettingsState,
  saved: CaptainSettingsState
): boolean {
  return (
    draft.notifications.missingCheckoutAlert !==
      saved.notifications.missingCheckoutAlert ||
    draft.notifications.weeklyQrRenewalAlert !==
      saved.notifications.weeklyQrRenewalAlert ||
    draft.notifications.monthlyReportReadyAlert !==
      saved.notifications.monthlyReportReadyAlert ||
    draft.notifications.newMemberAccountAlert !==
      saved.notifications.newMemberAccountAlert
  );
}

export function isCaptainSettingsDirty(
  draft: CaptainSettingsState,
  saved: CaptainSettingsState
): boolean {
  return (
    isWorkshopDirty(draft, saved) ||
    isSystemDirty(draft, saved) ||
    isNotificationsDirty(draft, saved)
  );
}
