import type { NotificationPreferenceId } from "@/src/features/settings/types/settings";

/**
 * Synthetic in-memory notification item for frontend preview.
 * Mapped directly to NotificationPreferenceId so toggling preferences
 * in /settings controls which categories appear in the Notification Panel.
 */
export interface DemoNotification {
  readonly id: string;
  readonly category: NotificationPreferenceId;
  readonly categoryLabel: string;
  readonly title: string;
  readonly body: string;
  readonly timeLabel: string;
  readonly read: boolean;
  readonly isSyntheticDemo: true;
}
