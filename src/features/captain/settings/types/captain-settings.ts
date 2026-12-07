export type CaptainSettingsSectionId =
  | "workshop"
  | "system"
  | "notifications"
  | "permissions";

export interface CaptainWorkshopSettings {
  workshopName: string;
  locationLabel: string;
  description: string;
}

export interface CaptainSystemPreviewSettings {
  defaultSessionTemplate: string;
  requireManualQrConfirmation: boolean;
  highlightUnresolvedSessions: boolean;
}

export type CaptainNotificationPreferenceKey =
  | "missingCheckoutAlert"
  | "weeklyQrRenewalAlert"
  | "monthlyReportReadyAlert"
  | "newMemberAccountAlert";

export type CaptainNotificationSettingsState = Record<
  CaptainNotificationPreferenceKey,
  boolean
>;

export interface CaptainSettingsState {
  workshop: CaptainWorkshopSettings;
  system: CaptainSystemPreviewSettings;
  notifications: CaptainNotificationSettingsState;
}

export interface CaptainSettingsValidationErrors {
  workshopName?: string;
  locationLabel?: string;
  description?: string;
  defaultSessionTemplate?: string;
}

export interface CaptainNotificationOption {
  readonly key: CaptainNotificationPreferenceKey;
  readonly title: string;
  readonly description: string;
}

export interface DeferredPolicyItem {
  readonly id: string;
  readonly category: string;
  readonly label: string;
  readonly note: string;
}
