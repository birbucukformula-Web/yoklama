import type {
  MockMemberAccountInfo,
  NotificationPreferenceItem,
  NotificationPreferencesState,
} from "@/src/features/settings/types/settings";
import { MOCK_CURRENT_MEMBER } from "@/src/features/workshop/data/mock-workshop";

/**
 * Shared mock account identity derived from MOCK_CURRENT_MEMBER.
 * Uses example.com as a clearly non-real placeholder email address.
 */
export const MOCK_ACCOUNT_INFO: MockMemberAccountInfo = {
  fullName: MOCK_CURRENT_MEMBER.displayName,
  email: "lidya.su@example.com",
  roleLabel: MOCK_CURRENT_MEMBER.roleLabel,
};

/**
 * Proposed frontend preview notification preferences (not final product requirements).
 * Stored in local React state only — no delivery or persistence is implemented.
 */
export const MOCK_NOTIFICATION_PREFERENCES: NotificationPreferenceItem[] = [
  {
    id: "workshop_reminders",
    title: "Atölye hatırlatmaları",
    description: "Planlanan atölye çalışmaları başlamadan önce hatırlatma al.",
    defaultEnabled: true,
  },
  {
    id: "checkout_reminders",
    title: "Çıkış yapmayı unutma hatırlatması",
    description:
      "Atölye oturumu sona erdiğinde çıkış QR taraması için hatırlatma al.",
    defaultEnabled: true,
  },
  {
    id: "team_announcements",
    title: "Ekip duyuruları",
    description: "Atölye takvimi ve genel ekip bilgilendirmelerini al.",
    defaultEnabled: false,
  },
];

export const INITIAL_NOTIFICATION_PREFERENCES: NotificationPreferencesState = {
  workshop_reminders: true,
  checkout_reminders: true,
  team_announcements: false,
};
