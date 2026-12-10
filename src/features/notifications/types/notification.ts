import type { NotificationPreferenceId } from "@/src/features/settings/types/settings";

export type DemoNotificationCategory =
  | NotificationPreferenceId
  | "attendance_updates";

/**
 * Synthetic in-memory notification item for frontend preview.
 * Preference-backed categories follow /settings toggles, while critical
 * "attendance_updates" notifications (corrections and request outcomes)
 * are always delivered exclusively to the affected member.
 */
export interface DemoNotification {
  readonly id: string;
  readonly category: DemoNotificationCategory;
  readonly categoryLabel: string;
  readonly title: string;
  readonly body: string;
  readonly timeLabel: string;
  readonly read: boolean;
  readonly isSyntheticDemo: true;
}
